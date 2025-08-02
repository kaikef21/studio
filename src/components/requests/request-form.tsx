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
import { Loader2, Sparkles, Upload, CalendarIcon } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

const formSchema = z.object({
  title: z.string().min(5, { message: "O título deve ter pelo menos 5 caracteres." }),
  justification: z.string().min(10, { message: "A justificativa deve ter pelo menos 10 caracteres." }),
  description: z.string().min(20, { message: "A descrição deve ter pelo menos 20 caracteres." }),
  workflow: z.enum(["Viabilidade Industrial", "Comitê de Mudanças"], {
    required_error: "Você precisa selecionar um tipo de fluxo."
  }),
  type: z.enum(["Permanente", "Temporária"], {
    required_error: "Você precisa selecionar o tipo de mudança."
  }),
  unit: z.string({ required_error: "Você deve selecionar uma unidade." }),
  deadline: z.date().optional(),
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
    },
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FormField
            control={form.control}
            name="workflow"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Fluxo de Trabalho</FormLabel>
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
           <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Prazo para Avaliação</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Escolha uma data</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date() }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Prazo final para as áreas enviarem seus pareceres.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>

        <FormItem>
          <FormLabel>Impactos da Área (Obrigatório)</FormLabel>
          <FormControl>
            <Textarea rows={4} placeholder="Descreva os impactos, formas de mitigação e prazos para a sua área." />
          </FormControl>
           <FormMessage />
        </FormItem>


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
