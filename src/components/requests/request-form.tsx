
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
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
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { summarizeChangeRequestForReviewer } from "@/ai/flows/summarize-change-request"
import { useState, useEffect, useCallback } from "react"
import { Loader2, Sparkles, Upload, File as FileIcon, X } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { db, storage } from "@/lib/firebase"
import { collection, addDoc, getDocs, query, serverTimestamp, doc, getDoc } from "firebase/firestore"
import { ref, getDownloadURL, uploadBytesResumable } from "firebase/storage"
import type { Area, User, ChangeRequest } from "@/lib/types"
import { useUserContext } from "@/context/user-context"
import { DIRECTORATES } from "@/lib/types"
import { cn } from "@/lib/utils"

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
  const [isGenerating, setIsGenerating] = useState(false)
  const [reviewerArea, setReviewerArea] = useState("")
  const [summary, setSummary] = useState("")
  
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
  
  const attachments = form.watch("attachments") ?? []

  const selectedWorkflow = form.watch("workflow");

  useEffect(() => {
    if (selectedWorkflow) {
        let areasForWorkflow: Area[] = [];

        // Always include committee areas
        areasForWorkflow.push(...allAreas.filter(area => area.type === 'Comitê de Mudanças'));

        // If workflow is 'Viabilidade Industrial', also include those areas
        if (selectedWorkflow === 'Viabilidade Industrial') {
             areasForWorkflow.push(...allAreas.filter(area => area.type === 'Viabilidade Industrial'));
        }
        
        const areaIds = [...new Set(areasForWorkflow.map(a => a.id))];

        form.setValue("impactedAreaIds", areaIds);
    } else {
        form.setValue("impactedAreaIds", []);
    }
  }, [selectedWorkflow, allAreas, form]);


  async function handleGenerateSummary() {
    const { title, justification, currentSituation, proposedChange, objective } = form.getValues()
    const description = `Situação Atual: ${currentSituation}\nMudança Proposta: ${proposedChange}\nObjetivo: ${objective}`;

    if (!title || !description || !justification || !reviewerArea) {
      toast({
        variant: "destructive",
        title: "Informação Faltando",
        description: "Por favor, preencha todos os campos de descrição e selecione uma Área do Revisor para gerar um resumo.",
      })
      return
    }

    setIsGenerating(true)
    setSummary("")
    try {
      const result = await summarizeChangeRequestForReviewer({
        changeRequestDetails: `Título: ${title}\nJustificativa: ${justification}\nDescrição: ${description}`,
        reviewerArea: reviewerArea,
      })
      setSummary(result.summary)
    } catch (error) {
      console.error("Erro ao Gerar Resumo com IA:", error)
      toast({
        variant: "destructive",
        title: "Erro ao Gerar Resumo",
        description: "Não foi possível gerar o resumo. Por favor, tente novamente.",
      })
    } finally {
      setIsGenerating(false)
    }
  }
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("🚀 onSubmit chamado");
    setIsSubmitting(true);

    if (!currentUser) {
        toast({ variant: "destructive", title: "Erro de Autenticação", description: "Usuário não está logado." });
        setIsSubmitting(false);
        return;
    }

    try {
        let uploadedAttachments: { name: string; url: string }[] = [];
        console.log("Attachments no onSubmit:", values.attachments);

        if (values.attachments && values.attachments.length > 0) {
            console.log("🔄 Iniciando upload dos anexos:", values.attachments);
            const uploadPromises = values.attachments.map(file => {
                const uniqueName = `${Date.now()}_${file.name}`;
                const storageRef = ref(storage, `attachments/${uniqueName}`);
                const uploadTask = uploadBytesResumable(storageRef, file);

                return new Promise<{ name: string, url: string }>((resolve, reject) => {
                    uploadTask.on('state_changed',
                        (snapshot) => {}, // progress
                        (error) => {
                            console.error(`❌ Erro no upload de ${file.name}:`, error);
                            reject(error);
                        },
                        async () => {
                            try {
                                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                                console.log(`✅ Upload concluído para ${file.name}`);
                                resolve({ name: file.name, url: downloadURL });
                            } catch (error) {
                                console.error(`❌ Erro ao obter URL de download para ${file.name}:`, error);
                                reject(error);
                            }
                        }
                    );
                });
            });
            
            uploadedAttachments = await Promise.all(uploadPromises);
            console.log("📂 Todas as URLs de upload obtidas:", uploadedAttachments);
        } else {
            console.log("📎 Nenhum anexo para fazer upload.");
        }

        console.log("📁 Upload concluído, preparando dados para Firestore");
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
            submittedDate: serverTimestamp(),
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
        
        console.log("📝 Salvando solicitação no Firestore:", newRequestData);
        const docRef = await addDoc(collection(db, "changeRequests"), newRequestData);
        console.log("✅ Solicitação salva com sucesso. ID:", docRef.id);

        toast({
            title: "Solicitação Enviada",
            description: "Sua solicitação foi enviada para revisão.",
        });
    
        router.push(`/dashboard/requests/${docRef.id}`);

    } catch (error) {
        console.error("❌ Erro no processo de envio:", error);
        toast({
            variant: "destructive",
            title: "Erro ao Enviar",
            description: "Ocorreu um erro ao salvar sua solicitação. Por favor, tente novamente.",
        });
    } finally {
        setIsSubmitting(false);
        console.log("🔚 onSubmit finalizado - loading desativado");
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
          render={({ field }) => (
            <FormItem>
              <FormLabel>Anexos de Documentos</FormLabel>
              <FormControl>
                <div
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files) {
                      const newFiles = Array.from(e.dataTransfer.files);
                      const currentFiles = field.value || [];
                      field.onChange([...currentFiles, ...newFiles]);
                    }
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80"
                >
                  <label htmlFor="dropzone-file" className={cn("flex flex-col items-center justify-center w-full h-full", { "hidden": attachments.length > 0 })}>
                    <Upload className="w-8 h-8 mb-3 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Clique para enviar</span> ou arraste e solte</p>
                    <p className="text-xs text-muted-foreground">PDF, DOCX, XLSX, etc.</p>
                  </label>
                  <input
                    id="dropzone-file"
                    type="file"
                    className="hidden"
                    multiple
                    onChange={(e) => {
                      if (e.target.files) {
                        const newFiles = Array.from(e.target.files);
                        const currentFiles = field.value || [];
                        field.onChange([...currentFiles, ...newFiles]);
                      }
                    }}
                  />
                  {attachments.length > 0 && (
                    <div className="p-4 w-full">
                      <p className="text-sm font-medium mb-2">Arquivos selecionados:</p>
                      <ul className="space-y-2">
                        {attachments.map((file, index) => (
                          <li key={`${file.name}-${index}`} className="flex items-center justify-between p-2 border rounded-lg bg-background">
                            <div className="flex items-center gap-2">
                              <FileIcon className="h-5 w-5 text-muted-foreground" />
                              <span className="text-sm truncate max-w-xs">{file.name}</span>
                            </div>
                            <Button type="button" variant="ghost" size="icon" onClick={() => {
                                const updatedAttachments = [...attachments];
                                updatedAttachments.splice(index, 1);
                                form.setValue("attachments", updatedAttachments);
                            }}><X className="h-4 w-4" /></Button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />


        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl"><Sparkles className="text-primary" />Resumo com IA</CardTitle>
            <FormDescription>Gere um resumo desta solicitação de mudança adaptado para a área de um revisor específico.</FormDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                    <FormLabel>Área do Revisor</FormLabel>
                    <Select onValueChange={setReviewerArea} value={reviewerArea}>
                    <FormControl>
                        <SelectTrigger><SelectValue placeholder="Selecione uma área para personalizar o resumo" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {allAreas.map((area) => <SelectItem key={area.id} value={area.name}>{area.name}</SelectItem>)}
                    </SelectContent>
                    </Select>
                </div>
                <div className="md:self-end">
                    <Button type="button" onClick={handleGenerateSummary} disabled={isGenerating} className="w-full">
                        {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Gerar Resumo
                    </Button>
                </div>
            </div>
            
            {isGenerating && <div className="text-center p-4">Gerando resumo...</div>}
            
            {summary && (
              <FormItem>
                <FormLabel>Resumo Gerado para {reviewerArea}</FormLabel>
                <Textarea readOnly value={summary} rows={5} className="bg-background" />
              </FormItem>
            )}
          </CardContent>
        </Card>

        <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enviar Solicitação
        </Button>
      </form>
    </Form>
  )
}

    