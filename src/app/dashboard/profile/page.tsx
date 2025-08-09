
"use client";

import { useUserContext } from "@/context/user-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Upload, Check, X, User, Phone, Briefcase, Building, Library, Calendar, Shield, LogIn } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider, updateProfile } from "firebase/auth";
import { auth, db, storage } from "@/lib/firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import React, { useState, useEffect, useCallback } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import type { Area } from "@/lib/types";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


const profileSchema = z.object({
  name: z.string().min(3, { message: "O nome deve ter no mínimo 3 caracteres." }),
  jobTitle: z.string().optional(),
  phone: z.string().optional(),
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


const InfoRow = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: React.ReactNode }) => (
    <div className="flex items-center justify-between py-2 text-sm">
        <div className="flex items-center gap-3 text-muted-foreground">
            <Icon className="h-4 w-4" />
            <span>{label}</span>
        </div>
        <span className="font-medium text-right">{value || <span className="text-muted-foreground">Não informado</span>}</span>
    </div>
);


export default function ProfilePage() {
  const { currentUser, setCurrentUser } = useUserContext();
  const { toast } = useToast();
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [areaName, setAreaName] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [imgSrc, setImgSrc] = useState('')
  const [crop, setCrop] = useState<Crop>()
  const [completedCrop, setCompletedCrop] = useState<Crop>()
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const imgRef = React.useRef<HTMLImageElement | null>(null);

  const fetchAreaData = useCallback(async () => {
    if (currentUser?.areaId) {
      const areaDoc = await getDoc(doc(db, "areas", currentUser.areaId));
      if (areaDoc.exists()) {
        setAreaName((areaDoc.data() as Area).name);
      }
    }
  }, [currentUser?.areaId]);

  useEffect(() => {
    fetchAreaData();
  }, [fetchAreaData]);


  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: {
      name: currentUser?.name || "",
      jobTitle: currentUser?.jobTitle || "",
      phone: currentUser?.phone || "",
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
        const updatedProfileData: any = {
          name: values.name,
          // O cargo do Diretor só pode ser alterado por um admin, não no perfil.
          jobTitle: currentUser?.roles.includes('Diretor') ? currentUser.jobTitle : values.jobTitle,
          phone: values.phone,
        };

        if (values.avatar) {
            const avatarRef = ref(storage, `avatars/${user.uid}/avatar.png`);
            await uploadBytes(avatarRef, values.avatar, { contentType: 'image/png' });
            newAvatarUrl = await getDownloadURL(avatarRef);
            updatedProfileData.avatarUrl = newAvatarUrl;
        }

        await updateProfile(user, {
            displayName: values.name,
            photoURL: newAvatarUrl,
        });

        const userDocRef = doc(db, "users", user.uid);
        await updateDoc(userDocRef, updatedProfileData);
        
        const updatedUser = { ...currentUser, ...updatedProfileData, avatarUrl: newAvatarUrl };
        setCurrentUser(updatedUser);

        toast({ title: "Sucesso!", description: "Seu perfil foi atualizado." });
        setAvatarPreview(null);
        profileForm.setValue('avatar', undefined);
        setIsEditing(false);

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
            <p className="text-muted-foreground">Gerencie suas informações pessoais, de segurança e de conta.</p>
        </div>
      
      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="personal">Dados Pessoais</TabsTrigger>
            <TabsTrigger value="security">Segurança</TabsTrigger>
        </TabsList>
        <TabsContent value="personal">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                        <CardTitle>Informações Pessoais</CardTitle>
                        <CardDescription>Veja e edite suas informações.</CardDescription>
                        </div>
                        <Button variant={isEditing ? "ghost" : "outline"} size="sm" onClick={() => setIsEditing(!isEditing)}>
                            {isEditing ? "Cancelar" : "Editar Perfil"}
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Form {...profileForm}>
                        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
                            <div className="flex flex-col items-center space-y-4">
                                <Avatar className="h-24 w-24">
                                    <AvatarImage src={avatarPreview || currentUser.avatarUrl} alt="Avatar do usuário"/>
                                    <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                {isEditing && (
                                    <Button asChild variant="outline" size="sm">
                                        <Label htmlFor="avatar-upload" className="cursor-pointer">
                                            <Upload className="mr-2 h-4 w-4" /> Trocar Foto
                                        </Label>
                                    </Button>
                                )}
                                <Input id="avatar-upload" type="file" className="hidden" accept="image/png, image/jpeg, image/gif" onChange={onSelectFile} disabled={!isEditing} />
                            </div>

                            {isEditing ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField control={profileForm.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>Nome Completo</FormLabel> <FormControl><Input {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
                                <FormField control={profileForm.control} name="jobTitle" render={({ field }) => ( <FormItem> <FormLabel>Cargo/Função</FormLabel> <FormControl><Input placeholder="Ex: Analista de TI" {...field} disabled={currentUser.roles.includes('Diretor')} /></FormControl> {currentUser.roles.includes('Diretor') && <FormMessage>O cargo do diretor não pode ser editado aqui.</FormMessage>} </FormItem> )}/>
                                <FormField control={profileForm.control} name="phone" render={({ field }) => ( <FormItem> <FormLabel>Telefone</FormLabel> <FormControl><Input placeholder="(XX) XXXXX-XXXX" {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
                                <div className="md:col-span-2 flex justify-end">
                                    <Button type="submit" disabled={isSubmittingProfile}>
                                        {isSubmittingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Salvar Alterações
                                    </Button>
                                </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <InfoRow icon={User} label="Nome Completo" value={currentUser.name} />
                                    <InfoRow icon={Briefcase} label="Cargo/Função" value={currentUser.jobTitle} />
                                    <InfoRow icon={Phone} label="Telefone" value={currentUser.phone} />
                                </div>
                            )}

                            <Separator/>

                             <div className="space-y-2">
                                <h3 className="font-semibold text-md">Informações da Conta</h3>
                                <InfoRow icon={User} label="E-mail" value={currentUser.email} />
                                <InfoRow icon={Building} label="Unidade" value={currentUser.unit} />
                                <InfoRow icon={Library} label="Área" value={areaName} />
                                <InfoRow icon={Calendar} label="Membro desde" value={currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString() : 'N/A'} />
                            </div>
                            
                            <Separator/>

                            <Alert>
                                <AlertTitle className="flex items-center gap-2"><Shield className="h-4 w-4"/> Seus Perfis</AlertTitle>
                                <AlertDescription className="flex flex-wrap gap-2 pt-2">
                                    {currentUser.roles.map(role => <Badge key={role} variant={role === 'SGI/Admin' ? 'destructive' : 'secondary'}>{role}</Badge>)}
                                </AlertDescription>
                            </Alert>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="security">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                    <CardTitle>Alterar Senha</CardTitle>
                    <CardDescription>Para sua segurança, escolha uma senha forte.</CardDescription>
                    </CardHeader>
                    <CardContent>
                    <Form {...passwordForm}>
                        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
                        <FormField control={passwordForm.control} name="currentPassword" render={({ field }) => ( <FormItem> <FormLabel>Senha Atual</FormLabel> <FormControl><Input type="password" {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
                        <FormField control={passwordForm.control} name="newPassword" render={({ field }) => ( <FormItem> <FormLabel>Nova Senha</FormLabel> <FormControl><Input type="password" {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
                        <FormField control={passwordForm.control} name="confirmPassword" render={({ field }) => ( <FormItem> <FormLabel>Confirmar Nova Senha</FormLabel> <FormControl><Input type="password" {...field} /></FormControl> <FormMessage /> </FormItem> )}/>
                        <Button type="submit" disabled={isSubmittingPassword}>
                            {isSubmittingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Salvar Nova Senha
                        </Button>
                        </form>
                    </Form>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                    <CardTitle>Histórico de Atividade</CardTitle>
                    <CardDescription>Últimos acessos e atividades na sua conta.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="h-72">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>Atividade</TableHead>
                                    <TableHead className="text-right">Data</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(currentUser.activityHistory && currentUser.activityHistory.length > 0) ? (
                                        currentUser.activityHistory.slice().reverse().map((activity, index) => (
                                            <TableRow key={index}>
                                                <TableCell className="flex items-center gap-2">
                                                    <LogIn className="h-4 w-4 text-muted-foreground"/> 
                                                    <span className="font-medium">{activity.activity}</span>
                                                </TableCell>
                                                <TableCell className="text-right text-muted-foreground">{new Date(activity.timestamp).toLocaleString()}</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={2} className="h-24 text-center">Nenhuma atividade registrada.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </TabsContent>
      </Tabs>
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
