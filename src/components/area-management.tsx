
"use client";

import { useState } from "react";
import { areas as initialAreas } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import type { Area } from "@/lib/types";

export function AreaManagement() {
    const [areas, setAreas] = useState<Area[]>(initialAreas);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingArea, setEditingArea] = useState<Area | null>(null);

    const handleAddArea = (event: React.FormEvent) => {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const newAreaNameInput = form.elements.namedItem('name') as HTMLInputElement;
        const newAreaName = newAreaNameInput.value;
        const newAreaTypeInput = form.elements.namedItem('type') as HTMLSelectElement;
        const newAreaType = newAreaTypeInput.value;

        if (newAreaName.trim() && newAreaType.trim()) {
            const newArea: Area = {
                id: `area-${Date.now()}`,
                name: newAreaName.trim(),
                type: newAreaType as Area['type'],
            };
            const updatedAreas = [...areas, newArea];
            setAreas(updatedAreas);
            initialAreas.push(newArea); // Update the central source
            setIsAddDialogOpen(false);
        }
    };

    const handleEditClick = (area: Area) => {
        setEditingArea(area);
        setIsEditDialogOpen(true);
    };
    
    const handleUpdateArea = (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingArea) return;

        const form = event.currentTarget as HTMLFormElement;
        const updatedAreaNameInput = form.elements.namedItem('name') as HTMLInputElement;
        const updatedAreaName = updatedAreaNameInput.value;
        const updatedAreaTypeInput = form.elements.namedItem('type') as HTMLSelectElement;
        const updatedAreaType = updatedAreaTypeInput.value as Area['type'];

        const updatedAreas = areas.map(a => a.id === editingArea.id ? { ...a, name: updatedAreaName, type: updatedAreaType } : a);
        setAreas(updatedAreas);
        
        const areaIndex = initialAreas.findIndex(a => a.id === editingArea.id);
        if (areaIndex !== -1) {
            initialAreas[areaIndex] = { ...initialAreas[areaIndex], name: updatedAreaName, type: updatedAreaType };
        }
        
        setIsEditDialogOpen(false);
        setEditingArea(null);
    };
    
    const handleDeleteArea = (areaId: string) => {
        setAreas(areas.filter(a => a.id !== areaId));
        const areaIndex = initialAreas.findIndex(a => a.id === areaId);
        if (areaIndex !== -1) {
            initialAreas.splice(areaIndex, 1);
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
                                    <DialogDescription>
                                        Crie uma nova área para avaliação de impacto.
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
                                            placeholder="ex: Recursos Humanos"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="type" className="text-right">
                                            Tipo
                                        </Label>
                                         <select
                                            id="type"
                                            name="type"
                                            className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                            required
                                            defaultValue=""
                                        >
                                            <option value="" disabled>Selecione o tipo</option>
                                            <option value="Viabilidade Industrial">Viabilidade Industrial</option>
                                            <option value="Comitê de Mudanças">Comitê de Mudanças</option>
                                        </select>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Salvar Área</Button>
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
                                                    <AlertDialogDescription>
                                                        Essa ação não pode ser desfeita. Isso irá excluir permanentemente a área.
                                                    </AlertDialogDescription>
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

                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                     <DialogContent>
                        <form onSubmit={handleUpdateArea}>
                            <DialogHeader>
                                <DialogTitle>Editar Área</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-name" className="text-right">
                                        Nome
                                    </Label>
                                    <Input
                                        id="edit-name"
                                        name="name"
                                        defaultValue={editingArea?.name}
                                        className="col-span-3"
                                        required
                                    />
                                </div>
                                 <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="edit-type" className="text-right">
                                        Tipo
                                    </Label>
                                     <select
                                        id="edit-type"
                                        name="type"
                                        className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                        required
                                        defaultValue={editingArea?.type}
                                    >
                                        <option value="Viabilidade Industrial">Viabilidade Industrial</option>
                                        <option value="Comitê de Mudanças">Comitê de Mudanças</option>
                                    </select>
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
