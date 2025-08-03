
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
import { areas, units } from "@/lib/data"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { summarizeChangeRequestForReviewer } from "@/ai/flows/summarize-change-request"
import { useState } from "react"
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
  unit: z.string({ required_error: "Você deve selecionar uma unidade." }),
})

export function RequestForm() {
  const { toast } = useToast()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [reviewerArea, setReviewerArea] = useState("")
  const [summary, setSummary] = useState("")
  const [attachments, setAttachments] = useState<File[]>([])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      justification: "",
      currentSituation: "",
      proposedChange: "",
      objective: "",
    },
  })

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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files)
      setAttachments(prev => [...prev, ...newFiles]);
    }
  }

  const removeAttachment = (fileName: string) => {
    setAttachments(prev => prev.filter(file => file.name !== fileName));
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    // TODO: Upload files to Firebase Storage and get URLs
    console.log("Files to upload:", attachments);
    console.log("Form values:", values)
    
    setTimeout(() => {
        toast({
            title: "Solicitação Enviada",
            description: "Sua solicitação foi enviada para revisão inicial do administrador.",
        })
        router.push("/dashboard") // Redirect to dashboard after submission
        setIsSubmitting(false)
    }, 1500)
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
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a unidade" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {units.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {unit}
                        </SelectItem>
                      ))}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="workflow"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Fluxo de Trabalho</FormLabel>
                 <FormDescription>Selecione o fluxo inicial para esta solicitação.</FormDescription>
                <FormControl>
                  <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-2">
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="Viabilidade Industrial" />
                      </FormControl>
                      <FormLabel className="font-normal">Viabilidade Industrial</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="Comitê de Mudanças" />
                      </FormControl>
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
                  <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-2">
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="Permanente" />
                      </FormControl>
                      <FormLabel className="font-normal">Permanente</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value="Temporária" />
                      </FormControl>
                      <FormLabel className="font-normal">Temporária</FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormItem>
          <FormLabel>Anexos de Documentos</FormLabel>
          <FormControl>
            <div className="flex items-center justify-center w-full">
                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-3 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Clique para enviar</span> ou arraste e solte</p>
                        <p className="text-xs text-muted-foreground">PDF, DOCX, XLSX, etc.</p>
                    </div>
                    <input id="dropzone-file" type="file" className="hidden" multiple onChange={handleFileChange} />
                </label>
            </div>
          </FormControl>
           {attachments.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">Arquivos selecionados:</p>
              <ul className="space-y-2">
                {attachments.map(file => (
                  <li key={file.name} className="flex items-center justify-between p-2 border rounded-lg bg-muted/50">
                    <div className="flex items-center gap-2">
                      <FileIcon className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm">{file.name}</span>
                    </div>
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeAttachment(file.name)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </FormItem>

        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Sparkles className="text-primary" />
              Resumo com IA
            </CardTitle>
            <FormDescription>
              Gere um resumo desta solicitação de mudança adaptado para a área de um revisor específico.
            </FormDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                    <FormLabel>Área do Revisor</FormLabel>
                    <Select onValueChange={setReviewerArea} value={reviewerArea}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Selecione uma área para personalizar o resumo" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {areas.map((area) => (
                        <SelectItem key={area.id} value={area.name}>
                            {area.name}
                        </SelectItem>
                        ))}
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
