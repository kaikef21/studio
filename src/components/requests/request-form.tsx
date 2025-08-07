"use client"

import { useState, useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon, Loader2, UploadCloud, X, File as FileIcon, Wand2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { useToast } from "@/hooks/use-toast"
import { db, storage } from "@/lib/firebase"
import { collection, getDocs, addDoc, serverTimestamp, query, doc, setDoc } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { useUserContext } from "@/context/user-context"
import { useRouter } from "next/navigation"
import type { Area, AreaType, ChangeRequest, DirectorateName, User } from "@/lib/types"
import { DIRECTORATES } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"


const formSchema = z.object({
  title: z.string().min(5, "O título é obrigatório e deve ter pelo menos 5 caracteres."),
  unit: z.string({ required_error: "A seleção da unidade é obrigatória." }),
  type: z.enum(['Permanente', 'Temporária'], { required_error: "O tipo de mudança é obrigatório." }),
  deadline: z.date().optional(),
  justification: z.string().min(10, "A justificativa é obrigatória e deve ter pelo menos 10 caracteres."),
  description: z.object({
    currentSituation: z.string().min(10, "A situação atual é obrigatória."),
    proposedChange: z.string().min(10, "A mudança proposta é obrigatória."),
    objective: z.string().min(10, "O objetivo da mudança é obrigatório."),
  }),
  workflow: z.enum(['Viabilidade Industrial', 'Comitê de Mudanças'], { required_error: "A seleção do workflow é obrigatória." }),
  impactedAreaIds: z.array(z.string()).optional(),
  attachments: z.array(z.instanceof(File)).optional(),
});


export function RequestForm() {
  const { currentUser } = useUserContext();
  const router = useRouter();
  const { toast } = useToast();
  
  const [areas, setAreas] = useState<Area[]>([]);
  const [units, setUnits] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      justification: "",
      description: {
        currentSituation: "",
        proposedChange: "",
        objective: "",
      },
      impactedAreaIds: [],
      attachments: [],
    },
  });

  const workflow = form.watch("workflow");

  useEffect(() => {
    async function fetchData() {
      try {
        const areasSnapshot = await getDocs(collection(db, "areas"));
        setAreas(areasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Area)));

        const unitsSnapshot = await getDocs(collection(db, "units"));
        setUnits(unitsSnapshot.docs.map(doc => doc.data().name as string));

      } catch (error) {
        console.error("Erro ao buscar dados iniciais:", error);
        toast({ variant: "destructive", title: "Erro", description: "Não foi possível carregar áreas e unidades." });
      }
    }
    fetchData();
  }, [toast]);
  
  const filteredAreas = areas.filter(area => area.type === workflow);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    console.log("🚀 onSubmit chamado");
    
    if (!currentUser) {
      console.log("❌ Usuário não está logado");
      toast({ variant: "destructive", title: "Erro de Autenticação", description: "Usuário não está logado." });
      setIsSubmitting(false);
      return;
    }

    try {
      console.log("🔄 Iniciando upload dos anexos");
      const attachmentUrls: { name: string, url: string }[] = [];
      if (values.attachments && values.attachments.length > 0) {
        console.log("Attachments:", values.attachments);
        console.log("Instâncias:", values.attachments?.map(f => f instanceof File));
        
        const uploadPromises = values.attachments.map(async (file) => {
          const storageRef = ref(storage, `attachments/${Date.now()}-${file.name}`);
          await uploadBytes(storageRef, file);
          const url = await getDownloadURL(storageRef);
          return { name: file.name, url };
        });
        
        const uploadedFiles = await Promise.all(uploadPromises);
        attachmentUrls.push(...uploadedFiles);
        console.log("📁 Upload concluído", uploadedFiles);
      }

      console.log("📁 Upload concluído, preparando dados para Firestore");
      const newRequestData = {
        ...values,
        deadline: values.deadline ? values.deadline.toISOString() : null,
        attachments: attachmentUrls,
        submittedById: currentUser.id,
        submittedDate: serverTimestamp(),
        status: 'Aguardando Revisão Inicial',
        approvals: {
          viability: [],
          committee: [],
          directors: DIRECTORATES.map(name => ({
            directorateName: name as DirectorateName,
            status: 'Pendente',
          })),
        },
        timeline: [
          {
            userId: currentUser.id,
            user: { name: currentUser.name, avatarUrl: currentUser.avatarUrl },
            action: 'Criou a solicitação',
            date: new Date().toISOString(),
          }
        ],
      };

      console.log("📝 Salvando solicitação no Firestore");
      const docRef = await addDoc(collection(db, "changeRequests"), newRequestData);
      
      console.log("✅ Solicitação salva com sucesso", docRef.id);
      toast({ title: "Solicitação Enviada", description: "Sua solicitação foi enviada para revisão." });
      
      router.push(`/dashboard/requests/${docRef.id}`);

    } catch (error) {
      console.error("❌ Erro no processo de envio:", error);
      toast({ variant: "destructive", title: "Erro ao Enviar", description: "Ocorreu um erro ao salvar sua solicitação. Por favor, tente novamente." });
    } finally {
      setIsSubmitting(false);
      console.log("🔚 onSubmit finalizado - loading desativado");
    }
  }

  // console.log("Form isValid?", form.formState.isValid);
  // console.log("Erros de validação:", form.formState.errors);
  // console.log("Form values", form.getValues());


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Coluna da Esquerda */}
            <div className="space-y-6">
                <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Título da Solicitação</FormLabel>
                        <FormControl><Input placeholder="Ex: Inclusão de novo aditivo na fórmula do produto X" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                     <FormField control={form.control} name="unit" render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                            <FormLabel>Unidade</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Selecione a unidade" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {units.map(unit => <SelectItem key={unit} value={unit}>{unit}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                     <FormField control={form.control} name="type" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tipo</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="Permanente">Permanente</SelectItem>
                                    <SelectItem value="Temporária">Temporária</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                </div>
                
                 {form.getValues("type") === 'Temporária' && (
                     <FormField control={form.control} name="deadline" render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Prazo para Reversão</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                            {field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Selecione uma data</span>}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < new Date()} initialFocus />
                                </PopoverContent>
                            </Popover>
                            <FormMessage />
                        </FormItem>
                    )} />
                )}

                <FormField control={form.control} name="justification" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Justificativa</FormLabel>
                        <FormControl><Textarea placeholder="Descreva por que esta mudança é necessária..." {...field} rows={4} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
            </div>

            {/* Coluna da Direita */}
            <div className="space-y-6">
                 <FormField control={form.control} name="description.currentSituation" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Situação Atual</FormLabel>
                        <FormControl><Textarea placeholder="Descreva o processo ou situação como está hoje." {...field} rows={4} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                 <FormField control={form.control} name="description.proposedChange" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Mudança Proposta</FormLabel>
                        <FormControl><Textarea placeholder="Descreva detalhadamente a mudança que você está propondo." {...field} rows={4} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                 <FormField control={form.control} name="description.objective" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Objetivo da Mudança</FormLabel>
                        <FormControl><Textarea placeholder="Quais os resultados e benefícios esperados com esta mudança?" {...field} rows={4} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
            </div>
        </div>

        <div className="space-y-6 pt-6 border-t">
            <FormField control={form.control} name="workflow" render={({ field }) => (
                <FormItem className="space-y-3">
                    <FormLabel>Qual o fluxo de aprovação para esta mudança?</FormLabel>
                    <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger className="w-full md:w-1/2">
                                <SelectValue placeholder="Selecione o workflow necessário" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Comitê de Mudanças">Comitê de Mudanças</SelectItem>
                                <SelectItem value="Viabilidade Industrial">Viabilidade Industrial</SelectItem>
                            </SelectContent>
                        </Select>
                    </FormControl>
                    <FormDescription>
                        Selecione 'Viabilidade Industrial' para mudanças que afetam diretamente o processo produtivo. Caso contrário, 'Comitê de Mudanças'.
                    </FormDescription>
                    <FormMessage />
                </FormItem>
            )} />

             {workflow && (
                <FormField control={form.control} name="impactedAreaIds" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Áreas Impactadas ({workflow})</FormLabel>
                         <FormControl>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {filteredAreas.map((area) => (
                                    <FormItem key={area.id} className="flex flex-row items-start space-x-3 space-y-0">
                                        <FormControl>
                                            <input 
                                                type="checkbox"
                                                className="form-checkbox h-5 w-5 text-primary rounded border-gray-300 focus:ring-primary"
                                                checked={field.value?.includes(area.id)}
                                                onChange={(e) => {
                                                    const newValues = e.target.checked
                                                        ? [...(field.value || []), area.id]
                                                        : (field.value || []).filter(id => id !== area.id);
                                                    field.onChange(newValues);
                                                }}
                                            />
                                        </FormControl>
                                        <FormLabel className="font-normal">{area.name}</FormLabel>
                                    </FormItem>
                                ))}
                            </div>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
             )}
        </div>
        
        <div className="space-y-6 pt-6 border-t">
            <Controller
                control={form.control}
                name="attachments"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Anexos</FormLabel>
                        <FormControl>
                            <div className="flex flex-col items-center justify-center w-full">
                                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Clique para enviar</span> ou arraste e solte</p>
                                        <p className="text-xs text-muted-foreground">PDF, DOCX, XLSX, PNG, JPG (MAX. 5MB por arquivo)</p>
                                    </div>
                                    <Input 
                                      id="dropzone-file" 
                                      type="file" 
                                      className="hidden" 
                                      multiple
                                      onChange={(e) => {
                                        const files = e.target.files ? Array.from(e.target.files) : [];
                                        field.onChange([...(field.value || []), ...files]);
                                      }}
                                    />
                                </label>
                            </div>
                        </FormControl>
                        {field.value && field.value.length > 0 && (
                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {field.value.map((file, index) => (
                                    <div key={index} className="flex items-center p-2 pl-3 border rounded-lg bg-background">
                                        <FileIcon className="h-6 w-6 text-muted-foreground" />
                                        <span className="ml-2 text-sm font-medium truncate flex-1">{file.name}</span>
                                        <Button 
                                            type="button" 
                                            variant="ghost" 
                                            size="icon" 
                                            className="ml-2"
                                            onClick={() => {
                                                const newFiles = field.value ? [...field.value] : [];
                                                newFiles.splice(index, 1);
                                                field.onChange(newFiles);
                                            }}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>

        <Card className="bg-muted/50">
            <CardHeader className="flex-row items-center gap-4">
                 <div className="p-2 bg-primary/10 rounded-full">
                    <Wand2 className="h-6 w-6 text-primary" />
                 </div>
                 <div>
                    <CardTitle>Assistente de IA</CardTitle>
                    <CardDescription>Use a IA para preencher ou refinar seções do formulário.</CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                <Button type="button" variant="outline" disabled>
                    Preencher com IA (Em Breve)
                </Button>
            </CardContent>
        </Card>

        <div className="flex justify-end pt-6 border-t">
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enviar Solicitação
          </Button>
        </div>
      </form>
    </Form>
  )
}
