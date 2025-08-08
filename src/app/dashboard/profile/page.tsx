
"use client";

import { useUserContext } from "@/context/user-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Upload, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider, updateProfile } from "firebase/auth";
import { auth, db, storage } from "@/lib/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import React, { useState } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'


const profileSchema = z.object({
  name: z.string().min(3, { message: "O nome deve ter no mínimo 3 caracteres." }),
  avatar: z.instanceof(Blob).optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, { message: "A senha atual é obrigatória." }),
  newPassword: z.string().min(6, { message: "A nova senha deve ter no mínimo 6 caracteres." }),
  confirmPassword: z.string()
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "As senhas não coincidem.",
  path: ["confirmPassword"],
});

function getCroppedImg(image: HTMLImageElement, crop: Crop): Promise<Blob> {
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
        return Promise.reject(new Error('Failed to get 2D context'));
    }

    const pixelRatio = window.devicePixelRatio;
    canvas.width = crop.width * pixelRatio;
    canvas.height = crop.height * pixelRatio;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width,
        crop.height
    );

    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    reject(new Error('Canvas is empty'));
                    return;
                }
                resolve(blob);
            },
            "image/png",
            1
        );
    });
}


export default function ProfilePage() {
  const { currentUser, setCurrentUser } = useUserContext();
  const { toast } = useToast();
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [imgSrc, setImgSrc] = useState('')
  const [crop, setCrop] = useState<Crop>()
  const [completedCrop, setCompletedCrop] = useState<Crop>()
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const imgRef = React.useRef<HTMLImageElement | null>(null);


  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: currentUser?.name || "",
      avatar: undefined,
    }
  });
  
  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    }
  });

  const onProfileSubmit = async (values: z.infer<typeof profileSchema>) => {
    setIsSubmittingProfile(true);
    const user = auth.currentUser;

    if (!user || !currentUser) {
        toast({ variant: "destructive", title: "Erro", description: "Usuário não autenticado." });
        setIsSubmittingProfile(false);
        return;
    }

    try {
        let newAvatarUrl = currentUser.avatarUrl;

        // Upload new avatar if provided
        if (values.avatar) {
            const avatarRef = ref(storage, `avatars/${user.uid}/avatar.png`);
            await uploadBytes(avatarRef, values.avatar, { contentType: 'image/png' });
            newAvatarUrl = await getDownloadURL(avatarRef);
        }

        // Update profile in Firebase Auth
        await updateProfile(user, {
            displayName: values.name,
            photoURL: newAvatarUrl,
        });

        // Update user data in Firestore
        const userDocRef = doc(db, "users", user.uid);
        await updateDoc(userDocRef, {
            name: values.name,
            avatarUrl: newAvatarUrl,
        });
        
        // Update context state
        const updatedUser = { ...currentUser, name: values.name, avatarUrl: newAvatarUrl };
        setCurrentUser(updatedUser);

        toast({ title: "Sucesso!", description: "Seu perfil foi atualizado." });
        setAvatarPreview(null);
        profileForm.setValue('avatar', undefined);
        profileForm.reset({ name: values.name, avatar: undefined });

    } catch (error) {
        console.error("Erro ao atualizar perfil:", error);
        toast({ variant: "destructive", title: "Erro ao atualizar", description: "Não foi possível salvar as alterações do perfil." });
    } finally {
        setIsSubmittingProfile(false);
    }
  };


  const onPasswordSubmit = async (values: z.infer<typeof passwordSchema>) => {
    setIsSubmittingPassword(true);
    const user = auth.currentUser;

    if (!user || !user.email) {
      toast({ variant: "destructive", title: "Erro", description: "Usuário não autenticado." });
      setIsSubmittingPassword(false);
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(user.email, values.currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, values.newPassword);

      toast({
        title: "Sucesso!",
        description: "Sua senha foi alterada com sucesso.",
      });
      passwordForm.reset();
    } catch (error: any) {
      console.error("Erro ao alterar senha:", error);
      let description = "Ocorreu um erro. Tente novamente.";
      if (error.code === 'auth/wrong-password') {
        description = "A senha atual está incorreta.";
      }
      toast({
        variant: "destructive",
        title: "Erro ao alterar a senha",
        description: description,
      });
    } finally {
      setIsSubmittingPassword(false);
    }
  };
  
    const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setCrop(undefined) // Makes crop preview update between images.
            const reader = new FileReader()
            reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''))
            reader.readAsDataURL(e.target.files[0])
            setIsCropModalOpen(true);
        }
    }

    const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        imgRef.current = e.currentTarget;
        const { width, height } = e.currentTarget
        const crop = centerCrop(
            makeAspectCrop(
                {
                    unit: '%',
                    width: 90,
                },
                1,
                width,
                height,
            ),
            width,
            height,
        )
        setCrop(crop)
    }

    const handleCropConfirm = async () => {
        if (completedCrop?.width && completedCrop?.height && imgRef.current) {
            const croppedBlob = await getCroppedImg(imgRef.current, completedCrop);
            setAvatarPreview(URL.createObjectURL(croppedBlob));
            profileForm.setValue('avatar', croppedBlob);
            setIsCropModalOpen(false);
        }
    }


  if (!currentUser) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  return (
    <div className="space-y-6">
       <div>
            <h1 className="text-3xl font-bold tracking-tight mb-1">Meu Perfil</h1>
            <p className="text-muted-foreground">Gerencie suas informações pessoais e de segurança.</p>
        </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Informações Pessoais</CardTitle>
              <CardDescription>Atualize seu nome e sua foto de perfil.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...profileForm}>
                <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
                    <div className="flex flex-col items-center space-y-4">
                         <Avatar className="h-24 w-24">
                            <AvatarImage src={avatarPreview || currentUser.avatarUrl} alt="Avatar do usuário"/>
                            <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        
                        <Button asChild variant="outline" size="sm">
                            <Label htmlFor="avatar-upload" className="cursor-pointer">
                                <Upload className="mr-2 h-4 w-4" /> Trocar Foto
                            </Label>
                        </Button>
                        <Input
                            id="avatar-upload"
                            type="file"
                            className="hidden"
                            accept="image/png, image/jpeg, image/gif"
                            onChange={onSelectFile}
                        />

                    </div>

                    <FormField
                        control={profileForm.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nome Completo</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input value={currentUser.email} disabled />
                    </div>

                    <Alert>
                        <AlertTitle>Seus Perfis</AlertTitle>
                        <AlertDescription className="flex flex-wrap gap-2 pt-2">
                            {currentUser.roles.map(role => <Badge key={role} variant={role === 'SGI/Admin' ? 'destructive' : 'secondary'}>{role}</Badge>)}
                        </AlertDescription>
                    </Alert>

                     <Button type="submit" disabled={isSubmittingProfile} className="w-full">
                        {isSubmittingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Salvar Perfil
                    </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Alterar Senha</CardTitle>
              <CardDescription>Para sua segurança, escolha uma senha forte.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...passwordForm}>
                <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                  <FormField
                    control={passwordForm.control}
                    name="currentPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Senha Atual</FormLabel>
                        <FormControl><Input type="password" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={passwordForm.control}
                    name="newPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nova Senha</FormLabel>
                        <FormControl><Input type="password" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={passwordForm.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirmar Nova Senha</FormLabel>
                        <FormControl><Input type="password" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isSubmittingPassword}>
                    {isSubmittingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Salvar Nova Senha
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
       <Dialog open={isCropModalOpen} onOpenChange={setIsCropModalOpen}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Ajustar Imagem</DialogTitle>
                </DialogHeader>
                <div className="my-4">
                    {imgSrc && (
                        <ReactCrop
                            crop={crop}
                            onChange={c => setCrop(c)}
                            onComplete={(c) => setCompletedCrop(c)}
                            aspect={1}
                            circularCrop
                        >
                            <img ref={imgRef} alt="Crop me" src={imgSrc} onLoad={onImageLoad} style={{ maxHeight: '70vh' }}/>
                        </ReactCrop>
                    )}
                </div>
                <DialogFooter>
                     <Button variant="outline" onClick={() => setIsCropModalOpen(false)}>
                        <X className="mr-2 h-4 w-4" />
                        Cancelar
                    </Button>
                    <Button onClick={handleCropConfirm}>
                        <Check className="mr-2 h-4 w-4" />
                        Confirmar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
