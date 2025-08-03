
"use client";

import { useState } from "react";
import { units as initialUnits } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";

export function UnitManagement() {
    const [units, setUnits] = useState<string[]>(initialUnits);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingUnit, setEditingUnit] = useState<string | null>(null);
    const [originalUnitName, setOriginalUnitName] = useState<string | null>(null);

    const handleAddUnit = (event: React.FormEvent) => {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const newUnitNameInput = form.elements.namedItem('name') as HTMLInputElement;
        const newUnitName = newUnitNameInput.value;

        if (newUnitName.trim() && !units.includes(newUnitName.trim())) {
            const updatedUnits = [...units, newUnitName.trim()];
            setUnits(updatedUnits);
            initialUnits.push(newUnitName.trim()); // Update central source
            setIsAddDialogOpen(false);
        }
    };

    const handleEditClick = (unit: string) => {
        setOriginalUnitName(unit);
        setEditingUnit(unit);
        setIsEditDialogOpen(true);
    };

    const handleUpdateUnit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingUnit || !originalUnitName) return;

        const form = event.currentTarget as HTMLFormElement;
        const updatedUnitNameInput = form.elements.namedItem('name') as HTMLInputElement;
        const updatedUnitName = updatedUnitNameInput.value;
        
        const updatedUnits = units.map(u => u === originalUnitName ? updatedUnitName : u);
        setUnits(updatedUnits);

        const unitIndex = initialUnits.findIndex(u => u === originalUnitName);
        if (unitIndex !== -1) {
            initialUnits[unitIndex] = updatedUnitName;
        }

        setIsEditDialogOpen(false);
        setEditingUnit(null);
        setOriginalUnitName(null);
    };

    const handleDeleteUnit = (unitToDelete: string) => {
        setUnits(units.filter(u => u !== unitToDelete));
        const unitIndex = initialUnits.findIndex(u => u === unitToDelete);
        if (unitIndex !== -1) {
            initialUnits.splice(unitIndex, 1);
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
                                    <DialogDescription>
                                        Crie uma nova unidade (sede) para o sistema.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="name" className="text-right">
                                            Nome
                                        </Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            className="col-span-3"
                                            placeholder="ex: Alvoar São Paulo"
                                            required
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Salvar Unidade</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </CardHeader>
            <CardContent>
                <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nome da Unidade</TableHead>
                                <TableHead className="w-[100px] text-right">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {units.map((unit) => (
                                <TableRow key={unit}>
                                    <TableCell className="font-medium">{unit}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" size="icon" onClick={() => handleEditClick(unit)}>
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
                                                    <AlertDialogDescription>
                                                        Essa ação não pode ser desfeita. Isso irá excluir permanentemente a unidade.
                                                    </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handleDeleteUnit(unit)}>Continuar</AlertDialogAction>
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
                
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                     <DialogContent>
                        <form onSubmit={handleUpdateUnit}>
                            <DialogHeader>
                                <DialogTitle>Editar Unidade</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-name" className="text-right">
                                        Nome
                                    </Label>
                                    <Input
                                        id="edit-name"
                                        name="name"
                                        value={editingUnit || ''}
                                        onChange={(e) => setEditingUnit(e.target.value)}
                                        className="col-span-3"
                                        required
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Cancelar</Button>
                                <Button type="submit">Salvar Alterações</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

            </CardContent>
        </Card>
    );
}
