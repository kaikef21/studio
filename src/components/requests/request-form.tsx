
"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { db, storage } from "@/lib/firebase"
import { collection, addDoc, getDoc, doc } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import type { ChangeRequest, User } from "@/lib/types"
import { useUserContext } from "@/context/user-context"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import { useEffect, useCallback } from "react"
import type { Area } from "@/lib/types"
import { DIRECTORATES } from "@/lib/types"


const formSchema = z.object({
  title: z.string().min(5, { message: "O título deve ter pelo menos 5 caracteres." }),
  justification: z.string().min(10, { message: "A justificativa deve ter pelo menos 10 caracteres." }),
  currentSituation: z.string().min(10, { message: "A situação atual deve ser descrita." }),
  proposedChange: z.string().min(10, { message: "A mudança proposta deve ser descrita." }),
  objective: z.string().min(10, { message: "O objetivo deve ser descrito." }),
  workflow: z.enum(["Viabilidade Industrial", "Comitê de Mudanças"], {
    required_error: "Você precisa selecionar um tipo de fluxo."
  }),
  type: z.enum(["Permanente", "Temporária"], {
    required_error: "Você precisa selecionar o tipo de mudança."
  }),
  unit: z.string().min(1, { message: "Você deve selecionar uma unidade." }),
  impactedAreaIds: z.array(z.string()),
  attachments: z.array(z.instanceof(File)).optional(),
})

interface Unit {
    id: string;
    name: string;
}

export function RequestForm() {
  const { toast } = useToast()
  const router = useRouter()
  const { currentUser } = useUserContext();
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [allAreas, setAllAreas] = useState<Area[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)

  const fetchData = useCallback(async () => {
    setIsLoadingData(true);
    try {
        const areasQuery = query(collection(db, "areas"));
        const unitsQuery = query(collection(db, "units"));

        const [areasSnapshot, unitsSnapshot] = await Promise.all([
            getDocs(areasQuery),
            getDocs(unitsQuery),
        ]);

        const areasList = areasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Area));
        const unitsList = unitsSnapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name } as Unit));
        
        setAllAreas(areasList);
        setUnits(unitsList);
    } catch (error) {
        console.error("Erro ao buscar áreas e unidades: ", error);
        toast({ variant: "destructive", title: "Erro ao carregar dados", description: "Não foi possível buscar as áreas e unidades." });
    } finally {
        setIsLoadingData(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      justification: "",
      currentSituation: "",
      proposedChange: "",
      objective: "",
      unit: "",
      impactedAreaIds: [],
      attachments: [],
    },
  })
  
  const selectedWorkflow = form.watch("workflow");

  useEffect(() => {
    if (selectedWorkflow) {
        let areasForWorkflow: Area[] = [];
        areasForWorkflow.push(...allAreas.filter(area => area.type === 'Comitê de Mudanças'));
        if (selectedWorkflow === 'Viabilidade Industrial') {
             areasForWorkflow.push(...allAreas.filter(area => area.type === 'Viabilidade Industrial'));
        }
        const areaIds = [...new Set(areasForWorkflow.map(a => a.id))];
        form.setValue("impactedAreaIds", areaIds);
    } else {
        form.setValue("impactedAreaIds", []);
    }
  }, [selectedWorkflow, allAreas, form]);
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    if (!currentUser) {
        toast({ variant: "destructive", title: "Erro de Autenticação", description: "Usuário não está logado." });
        setIsSubmitting(false);
        return;
    }

    try {
        let uploadedAttachments: { name: string; url: string }[] = [];
        const filesToUpload = values.attachments;
        
        if (filesToUpload && filesToUpload.length > 0) {
            const uploadPromises = filesToUpload.map(async (file) => {
                if (!(file instanceof File)) {
                    console.error("Item inválido detectado em anexos:", file);
                    throw new Error("Formato de anexo inválido detectado.");
                }
                const uniqueName = `${Date.now()}_${file.name}`;
                const storageRef = ref(storage, `attachments/${uniqueName}`);
                await uploadBytes(storageRef, file);
                const downloadURL = await getDownloadURL(storageRef);
                return { name: file.name, url: downloadURL };
            });
            uploadedAttachments = await Promise.all(uploadPromises);
        }
    
        const userDocRef = doc(db, "users", currentUser.id);
        const userDoc = await getDoc(userDocRef);
        if (!userDoc.exists()) {
            throw new Error("Perfil do usuário não encontrado. Não é possível criar a solicitação.");
        }
        const userData = userDoc.data() as User;
    
        const newRequestData: Omit<ChangeRequest, "id"> = {
            title: values.title,
            justification: values.justification,
            description: {
                currentSituation: values.currentSituation,
                proposedChange: values.proposedChange,
                objective: values.objective,
            },
            submittedById: currentUser.id,
            submittedDate: new Date().toISOString(),
            status: "Aguardando Revisão Inicial",
            attachments: uploadedAttachments,
            timeline: [{
                userId: currentUser.id,
                user: { name: userData.name, avatarUrl: userData.avatarUrl },
                action: "Criou a solicitação",
                date: new Date().toISOString(),
                comment: "Solicitação criada e enviada para revisão inicial.",
            }],
            approvals: {
                viability: [],
                committee: [],
                directors: DIRECTORATES.map((name) => ({ directorateName: name, status: "Pendente" as const })),
            },
            workflow: values.workflow,
            impactedAreaIds: values.impactedAreaIds,
            type: values.type,
            unit: values.unit,
        };

        const docRef = await addDoc(collection(db, "changeRequests"), newRequestData);
        
        toast({
            title: "Solicitação Enviada",
            description: "Sua solicitação foi enviada para revisão.",
        });
    
        router.push(`/dashboard/requests/${docRef.id}`);

    } catch (error) {
        console.error("Erro no processo de envio:", error);
        toast({
            variant: "destructive",
            title: "Erro ao Enviar",
            description: "Ocorreu um erro ao salvar sua solicitação. Por favor, tente novamente.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  if (isLoadingData) {
    return <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título</FormLabel>
                  <FormControl>
                    <Input placeholder="ex: Atualizar Software da Linha de Produção" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="unit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Unidade</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Selecione a unidade" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {units.map((unit) => <SelectItem key={unit.id} value={unit.name}>{unit.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        
        <FormField
          control={form.control}
          name="justification"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Justificativa</FormLabel>
              <FormControl>
                <Textarea placeholder="Explique brevemente por que essa mudança é necessária." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="currentSituation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Situação Atual</FormLabel>
              <FormControl>
                <Textarea rows={4} placeholder="Descreva o processo ou sistema como ele funciona hoje." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="proposedChange"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mudança Proposta</FormLabel>
              <FormControl>
                <Textarea rows={4} placeholder="Descreva em detalhes a mudança que está sendo proposta." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="objective"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Objetivo da Mudança</FormLabel>
              <FormControl>
                <Textarea rows={4} placeholder="Quais são os resultados e benefícios esperados com esta mudança?" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
            control={form.control}
            name="workflow"
            render={({ field }) => (
            <FormItem className="space-y-3">
                <FormLabel>Fluxo de Trabalho</FormLabel>
                <FormDescription>Ao selecionar um fluxo, todas as áreas correspondentes serão notificadas automaticamente.</FormDescription>
                <FormControl>
                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-row space-x-6">
                    <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl><RadioGroupItem value="Viabilidade Industrial" /></FormControl>
                    <FormLabel className="font-normal">Viabilidade Industrial</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl><RadioGroupItem value="Comitê de Mudanças" /></FormControl>
                    <FormLabel className="font-normal">Comitê de Mudanças</FormLabel>
                    </FormItem>
                </RadioGroup>
                </FormControl>
                <FormMessage />
            </FormItem>
            )}
        />

        <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
                <FormItem className="space-y-3">
                <FormLabel>Tipo de Mudança</FormLabel>
                <FormDescription>Indique se a mudança é permanente ou tem um prazo.</FormDescription>
                <FormControl>
                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-row space-x-6">
                    <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl><RadioGroupItem value="Permanente" /></FormControl>
                        <FormLabel className="font-normal">Permanente</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl><RadioGroupItem value="Temporária" /></FormControl>
                        <FormLabel className="font-normal">Temporária</FormLabel>
                    </FormItem>
                    </RadioGroup>
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <FormField
            control={form.control}
            name="impactedAreaIds"
            render={({ field }) => (
                <FormItem>
                    <FormControl>
                        <input type="hidden" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />

        <FormField
          control={form.control}
          name="attachments"
          render={({ field: { onChange, value, ...rest } }) => (
            <FormItem>
              <FormLabel>Anexos</FormLabel>
              <FormControl>
                <Input
                  type="file"
                  multiple
                  onChange={(e) => {
                    const files = e.target.files ? Array.from(e.target.files) : [];
                    onChange(files);
                  }}
                  {...rest}
                />
              </FormControl>
              <FormMessage />
              {value?.length && (
                <div className="text-sm text-muted-foreground">
                    Arquivos selecionados: {value.map(f => f.name).join(', ')}
                </div>
              )}
            </FormItem>
          )}
        />
        
        <Button type="submit" size="lg" disabled={isSubmitting || !form.formState.isValid}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enviar Solicitação
        </Button>
      </form>
    </Form>
  )
}
