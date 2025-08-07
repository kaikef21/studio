"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { db, storage } from "@/lib/firebase"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
  title: z.string().min(5, "Título obrigatório"),
  description: z.string().min(10, "Descrição obrigatória"),
})

type FormData = z.infer<typeof formSchema>

export function RequestForm() {
  const [attachments, setAttachments] = useState<File[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
  })

  const onSubmit = async (values: FormData) => {
    setIsSubmitting(true)
    try {
      console.log("Arquivos recebidos para upload:", attachments)
      const uploaded: { name: string; url: string }[] = []

      for (const file of attachments) {
        const storageRef = ref(storage, `anexos/${Date.now()}-${file.name}`)
        await uploadBytes(storageRef, file)
        const url = await getDownloadURL(storageRef)
        uploaded.push({ name: file.name, url })
      }

      console.log("URLs dos arquivos upados:", uploaded);

      const docData = {
        ...values,
        attachments: uploaded,
        createdAt: serverTimestamp(),
      }

      await addDoc(collection(db, "changeRequests"), docData)

      alert("Solicitação enviada com sucesso!")
    } catch (err) {
      console.error("Erro ao enviar a solicitação:", err)
      alert("Ocorreu um erro ao enviar a solicitação. Verifique o console.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label>Título</label>
        <Input {...register("title")} />
        {errors.title && <p className="text-red-500">{errors.title.message}</p>}
      </div>

      <div>
        <label>Descrição</label>
        <Textarea {...register("description")} />
        {errors.description && <p className="text-red-500">{errors.description.message}</p>}
      </div>

      <div>
        <label>Anexos</label>
        <Input
          type="file"
          multiple
          onChange={(e) => {
            const files = e.target.files ? Array.from(e.target.files) : []
            setAttachments(files)
          }}
        />
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isSubmitting ? "Enviando..." : "Enviar Solicitação"}
      </Button>
    </form>
  )
}
