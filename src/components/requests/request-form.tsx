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
import { Checkbox } from "@/components/ui/checkbox"
import { areas } from "@/lib/data"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { summarizeChangeRequestForReviewer } from "@/ai/flows/summarize-change-request"
import { useState } from "react"
import { Loader2, Sparkles, Upload } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import type { Area } from "@/lib/types"

const formSchema = z.object({
  title: z.string().min(5, { message: "O título deve ter pelo menos 5 caracteres." }),
  justification: z.string().min(10, { message: "A justificativa deve ter pelo menos 10 caracteres." }),
  description: z.string().min(20, { message: "A descrição deve ter pelo menos 20 caracteres." }),
  workflow: z.enum(["Viabilidade Industrial", "Comitê de Mudanças"], {
    required_error: "Você precisa selecionar um tipo de fluxo."
  }),
  impactedAreaIds: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "Você deve selecionar pelo menos uma área.",
  }),
})

export function RequestForm() {
  const { toast } = useToast()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [reviewerArea, setReviewerArea] = useState("")
  const [summary, setSummary] = useState("")

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      justification: "",
      description: "",
      impactedAreaIds: [],
    },
  })

  const selectedWorkflow = form.watch("workflow");

  const filteredAreas = areas.filter(area => {
    if (!selectedWorkflow) return true;
    // We also include 'Comitê de Mudanças' areas in the 'Viabilidade Industrial' workflow 
    // as they might be impacted, but their approval comes later.
    return area.type === selectedWorkflow || area.type === 'Comitê de Mudanças';
  })


  async function handleGenerateSummary() {
    const { title, description, justification } = form.getValues()
    if (!title || !description || !justification || !reviewerArea) {
      toast({
        variant: "destructive",
        title: "Informação Faltando",
        description: "Por favor, preencha Título, Justificativa, Descrição e selecione uma Área do Revisor para gerar um resumo.",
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

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    setTimeout(() => {
        console.log(values)
        toast({
            title: "Solicitação Enviada",
            description: "Sua solicitação de mudança foi enviada com sucesso para revisão.",
        })
        router.push("/dashboard/requests")
        setIsSubmitting(false)
    }, 1500)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição Completa</FormLabel>
              <FormControl>
                <Textarea rows={6} placeholder="Forneça uma descrição detalhada da mudança, incluindo escopo e objetivos." {...field} />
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
              <FormLabel>Tipo de Fluxo de Trabalho</FormLabel>
              <FormDescription>
                Selecione o fluxo apropriado para esta solicitação de mudança.
              </FormDescription>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="Viabilidade Industrial" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Viabilidade Industrial - Para mudanças complexas que requerem análise técnica prévia.
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="Comitê de Mudanças" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Comitê de Mudanças - Para mudanças padrão que seguem o fluxo de aprovação geral.
                    </FormLabel>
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
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel className="text-base">Áreas Impactadas</FormLabel>
                <FormDescription>Selecione todas as áreas que serão afetadas por esta mudança.</FormDescription>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {filteredAreas.map((item) => (
                <FormField
                  key={item.id}
                  control={form.control}
                  name="impactedAreaIds"
                  render={({ field }) => {
                    return (
                      <FormItem
                        key={item.id}
                        className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4 shadow-sm"
                      >
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(item.id)}
                            onCheckedChange={(checked) => {
                              return checked
                                ? field.onChange([...(field.value || []), item.id])
                                : field.onChange(field.value?.filter((value) => value !== item.id))
                            }}
                          />
                        </FormControl>
                        <div className="space-y-0.5">
                          <FormLabel className="font-normal">{item.name}</FormLabel>
                          <FormDescription className="text-xs">{item.type}</FormDescription>
                        </div>
                      </FormItem>
                    )
                  }}
                />
              ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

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
                    <input id="dropzone-file" type="file" className="hidden" />
                </label>
            </div>
          </FormControl>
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
