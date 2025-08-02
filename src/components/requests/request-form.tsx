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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const formSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  justification: z.string().min(10, { message: "Justification must be at least 10 characters." }),
  description: z.string().min(20, { message: "Description must be at least 20 characters." }),
  impactedAreas: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You must select at least one area.",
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
      impactedAreas: [],
    },
  })

  async function handleGenerateSummary() {
    const { title, description, justification } = form.getValues()
    if (!title || !description || !justification || !reviewerArea) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please fill in Title, Justification, Description and select a Reviewer Area to generate a summary.",
      })
      return
    }

    setIsGenerating(true)
    setSummary("")
    try {
      const result = await summarizeChangeRequestForReviewer({
        changeRequestDetails: `Title: ${title}\nJustification: ${justification}\nDescription: ${description}`,
        reviewerArea: reviewerArea,
      })
      setSummary(result.summary)
    } catch (error) {
      console.error("Error Generating AI Summary:", error)
      toast({
        variant: "destructive",
        title: "Error Generating Summary",
        description: "Could not generate the summary. Please try again.",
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
            title: "Request Submitted",
            description: "Your change request has been successfully submitted for review.",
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
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Update Production Line Software" {...field} />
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
              <FormLabel>Justification</FormLabel>
              <FormControl>
                <Textarea placeholder="Briefly explain why this change is necessary." {...field} />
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
              <FormLabel>Full Description</FormLabel>
              <FormControl>
                <Textarea rows={6} placeholder="Provide a detailed description of the change, including scope and objectives." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="impactedAreas"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel className="text-base">Impacted Areas</FormLabel>
                <FormDescription>Select all areas that will be affected by this change.</FormDescription>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {areas.map((item) => (
                <FormField
                  key={item.id}
                  control={form.control}
                  name="impactedAreas"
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
                                ? field.onChange([...field.value, item.id])
                                : field.onChange(field.value?.filter((value) => value !== item.id))
                            }}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">{item.name}</FormLabel>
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
          <FormLabel>Document Attachments</FormLabel>
          <FormControl>
            <div className="flex items-center justify-center w-full">
                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-3 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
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
              AI Summary
            </CardTitle>
            <FormDescription>
              Generate a summary of this change request tailored to a specific reviewer's area.
            </FormDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                    <FormLabel>Reviewer Area</FormLabel>
                    <Select onValueChange={setReviewerArea} value={reviewerArea}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select an area to tailor the summary" />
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
                        Generate Summary
                    </Button>
                </div>
            </div>
            
            {isGenerating && <div className="text-center p-4">Generating summary...</div>}
            
            {summary && (
              <FormItem>
                <FormLabel>Generated Summary for {reviewerArea}</FormLabel>
                <Textarea readOnly value={summary} rows={5} className="bg-background" />
              </FormItem>
            )}
          </CardContent>
        </Card>


        <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Request
        </Button>
      </form>
    </Form>
  )
}
