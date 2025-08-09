
"use client";

import { useState, useEffect, useCallback } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc, query } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Unit } from "@/lib/types";


export function UnitManagement() {
    const [units, setUnits] = useState<Unit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
    const { toast } = useToast();

    const fetchUnits = useCallback(async () => {
        setIsLoading(true);
        try {
            const unitsCollection = collection(db, "units");
            const q = query(unitsCollection);
            const querySnapshot = await getDocs(q);
            const unitsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Unit));
            setUnits(unitsList);
        } catch (error) {
            console.error("Erro ao buscar unidades: ", error);
            toast({ variant: "destructive", title: "Erro ao carregar dados", description: "Não foi possível buscar as unidades." });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchUnits();
    }, [fetchUnits]);

    const handleAddUnit = async (event: React.FormEvent) => {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const newUnitName = (form.elements.namedItem('name') as HTMLInputElement).value;
        const newUnitAcronym = (form.elements.namedItem('acronym') as HTMLInputElement).value;

        if (!newUnitName.trim() || !newUnitAcronym.trim()) {
            toast({ variant: "destructive", title: "Campos obrigatórios", description: "O nome e a sigla da unidade são necessários." });
            return;
        }

        setIsSubmitting(true);
        try {
            const docRef = await addDoc(collection(db, "units"), { 
                name: newUnitName.trim(),
                acronym: newUnitAcronym.trim().toUpperCase()
            });
            setUnits(prev => [...prev, { id: docRef.id, name: newUnitName.trim(), acronym: newUnitAcronym.trim().toUpperCase() }]);
            toast({ title: "Sucesso", description: "Unidade adicionada." });
            setIsAddDialogOpen(false);
        } catch (error) {
            console.error("Erro ao adicionar unidade: ", error);
            toast({ variant: "destructive", title: "Erro ao salvar", description: "Não foi possível adicionar a nova unidade." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditClick = (unit: Unit) => {
        setEditingUnit(unit);
        setIsEditDialogOpen(true);
    };

    const handleUpdateUnit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingUnit) return;
        
        const form = event.currentTarget as HTMLFormElement;
        const updatedUnitName = (form.elements.namedItem('name') as HTMLInputElement).value;
        const updatedUnitAcronym = (form.elements.namedItem('acronym') as HTMLInputElement).value;
        
        setIsSubmitting(true);
        try {
            const unitDocRef = doc(db, "units", editingUnit.id);
            await updateDoc(unitDocRef, { 
                name: updatedUnitName,
                acronym: updatedUnitAcronym.trim().toUpperCase()
            });
            setUnits(units.map(u => u.id === editingUnit.id ? { ...u, name: updatedUnitName, acronym: updatedUnitAcronym.trim().toUpperCase() } : u));
            toast({ title: "Sucesso", description: "Unidade atualizada." });
            setIsEditDialogOpen(false);
            setEditingUnit(null);
        } catch (error) {
            console.error("Erro ao atualizar unidade: ", error);
            toast({ variant: "destructive", title: "Erro ao salvar", description: "Não foi possível atualizar a unidade." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteUnit = async (unitId: string) => {
        try {
            await deleteDoc(doc(db, "units", unitId));
            setUnits(units.filter(u => u.id !== unitId));
            toast({ title: "Sucesso", description: "Unidade excluída." });
        } catch (error) {
            console.error("Erro ao excluir unidade: ", error);
            toast({ variant: "destructive", title: "Erro ao excluir", description: "Não foi possível excluir a unidade." });
        }
    };

    return (
        <Card>
            <CardHeader>
                 <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Unidades Registradas</CardTitle>
                        <CardDescription>Estas são as sedes disponíveis para seleção nas solicitações.</CardDescription>
                    </div>
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Unidade
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleAddUnit}>
                                <DialogHeader>
                                    <DialogTitle>Adicionar Nova Unidade</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="name" className="text-right">Nome</Label>
                                        <Input id="name" name="name" className="col-span-3" placeholder="ex: Alvoar São Paulo" required />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="acronym" className="text-right">Sigla</Label>
                                        <Input id="acronym" name="acronym" className="col-span-3" placeholder="ex: SP" required />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Salvar Unidade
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
                                    <TableHead>Nome da Unidade</TableHead>
                                    <TableHead>Sigla</TableHead>
                                    <TableHead className="w-[100px] text-right">Ações</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {units.map((unit) => (
                                    <TableRow key={unit.id}>
                                        <TableCell className="font-medium">{unit.name}</TableCell>
                                        <TableCell>{unit.acronym}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="icon" onClick={() => handleEditClick(unit)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                 <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="destructive" size="icon">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                        <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                                        <AlertDialogDescription>Essa ação não pode ser desfeita. Isso irá excluir permanentemente a unidade.</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteUnit(unit.id)}>Continuar</AlertDialogAction>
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
                        <form onSubmit={handleUpdateUnit}>
                            <DialogHeader>
                                <DialogTitle>Editar Unidade</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-name" className="text-right">Nome</Label>
                                    <Input
                                        id="edit-name"
                                        name="name"
                                        defaultValue={editingUnit?.name || ''}
                                        className="col-span-3"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-acronym" className="text-right">Sigla</Label>
                                    <Input
                                        id="edit-acronym"
                                        name="acronym"
                                        defaultValue={editingUnit?.acronym || ''}
                                        className="col-span-3"
                                        required
                                    />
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
