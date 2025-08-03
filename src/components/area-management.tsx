
"use client";

import { useState, useEffect, useCallback } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, query } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Pencil, Trash2, Loader2 } from "lucide-react";
import type { Area } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export function AreaManagement() {
    const [areas, setAreas] = useState<Area[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingArea, setEditingArea] = useState<Area | null>(null);
    const { toast } = useToast();

    const fetchAreas = useCallback(async () => {
        setIsLoading(true);
        try {
            const areasCollection = collection(db, "areas");
            const q = query(areasCollection);
            const querySnapshot = await getDocs(q);
            const areasList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Area));
            setAreas(areasList);
        } catch (error) {
            console.error("Erro ao buscar áreas: ", error);
            toast({ variant: "destructive", title: "Erro ao carregar dados", description: "Não foi possível buscar as áreas do banco de dados." });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchAreas();
    }, [fetchAreas]);

    const handleAddArea = async (event: React.FormEvent) => {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const newAreaName = (form.elements.namedItem('name') as HTMLInputElement).value;
        const newAreaType = (form.elements.namedItem('type') as HTMLSelectElement).value;

        if (!newAreaName.trim() || !newAreaType.trim()) {
            toast({ variant: "destructive", title: "Campos obrigatórios", description: "Nome e tipo são necessários." });
            return;
        }

        setIsSubmitting(true);
        try {
            const docRef = await addDoc(collection(db, "areas"), {
                name: newAreaName.trim(),
                type: newAreaType,
            });
            setAreas(prev => [...prev, { id: docRef.id, name: newAreaName.trim(), type: newAreaType as Area['type'] }]);
            toast({ title: "Sucesso", description: "Área adicionada." });
            setIsAddDialogOpen(false);
        } catch (error) {
            console.error("Erro ao adicionar área: ", error);
            toast({ variant: "destructive", title: "Erro ao salvar", description: "Não foi possível adicionar a nova área." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditClick = (area: Area) => {
        setEditingArea(area);
        setIsEditDialogOpen(true);
    };
    
    const handleUpdateArea = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingArea) return;

        const form = event.currentTarget as HTMLFormElement;
        const updatedAreaName = (form.elements.namedItem('name') as HTMLInputElement).value;
        const updatedAreaType = (form.elements.namedItem('type') as HTMLSelectElement).value as Area['type'];

        setIsSubmitting(true);
        try {
            const areaDocRef = doc(db, "areas", editingArea.id);
            await updateDoc(areaDocRef, { name: updatedAreaName, type: updatedAreaType });

            setAreas(areas.map(a => a.id === editingArea.id ? { ...a, name: updatedAreaName, type: updatedAreaType } : a));
            toast({ title: "Sucesso", description: "Área atualizada." });
            setIsEditDialogOpen(false);
            setEditingArea(null);
        } catch (error) {
            console.error("Erro ao atualizar área: ", error);
            toast({ variant: "destructive", title: "Erro ao salvar", description: "Não foi possível atualizar a área." });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const handleDeleteArea = async (areaId: string) => {
        try {
            await deleteDoc(doc(db, "areas", areaId));
            setAreas(areas.filter(a => a.id !== areaId));
            toast({ title: "Sucesso", description: "Área excluída." });
        } catch (error) {
            console.error("Erro ao excluir área: ", error);
            toast({ variant: "destructive", title: "Erro ao excluir", description: "Não foi possível excluir a área." });
        }
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Áreas Registradas</CardTitle>
                        <CardDescription>Estas são as áreas disponíveis para seleção nas solicitações de mudança.</CardDescription>
                    </div>
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Área
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleAddArea}>
                                <DialogHeader>
                                    <DialogTitle>Adicionar Nova Área</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="name" className="text-right">Nome</Label>
                                        <Input id="name" name="name" className="col-span-3" placeholder="ex: Recursos Humanos" required />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="type" className="text-right">Tipo</Label>
                                         <select id="type" name="type" className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required defaultValue="">
                                            <option value="" disabled>Selecione o tipo</option>
                                            <option value="Viabilidade Industrial">Viabilidade Industrial</option>
                                            <option value="Comitê de Mudanças">Comitê de Mudanças</option>
                                        </select>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Salvar Área
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </CardHeader>
            <CardContent>
                 {isLoading ? (
                    <div className="flex justify-center items-center h-40">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                 ) : (
                    <div className="border rounded-lg">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nome da Área</TableHead>
                                    <TableHead>Tipo</TableHead>
                                    <TableHead className="w-[100px] text-right">Ações</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {areas.map((area) => (
                                    <TableRow key={area.id}>
                                        <TableCell className="font-medium">{area.name}</TableCell>
                                        <TableCell>{area.type}</TableCell>
                                        <TableCell className="text-right">
                                           <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="icon" onClick={() => handleEditClick(area)}>
                                                    <Pencil className="h-4 w-4" />
                                                    <span className="sr-only">Editar</span>
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="destructive" size="icon">
                                                            <Trash2 className="h-4 w-4" />
                                                            <span className="sr-only">Excluir</span>
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                        <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                                        <AlertDialogDescription>Essa ação não pode ser desfeita. Isso irá excluir permanentemente a área.</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteArea(area.id)}>Continuar</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                           </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                 )}

                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                     <DialogContent>
                        <form onSubmit={handleUpdateArea}>
                            <DialogHeader>
                                <DialogTitle>Editar Área</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-name" className="text-right">Nome</Label>
                                    <Input id="edit-name" name="name" defaultValue={editingArea?.name} className="col-span-3" required />
                                </div>
                                 <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-type" className="text-right">Tipo</Label>
                                     <select id="edit-type" name="type" className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required defaultValue={editingArea?.type}>
                                        <option value="Viabilidade Industrial">Viabilidade Industrial</option>
                                        <option value="Comitê de Mudanças">Comitê de Mudanças</option>
                                    </select>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Cancelar</Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Salvar Alterações
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

            </CardContent>
        </Card>
    );
}
