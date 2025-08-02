"use client";

import { useState } from "react";
import { areas as initialAreas } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle } from "lucide-react";
import type { Area } from "@/lib/types";

export function AreaManagement() {
    const [areas, setAreas] = useState<Area[]>(initialAreas);
    const [newAreaName, setNewAreaName] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleAddArea = () => {
        if (newAreaName.trim()) {
            const newArea: Area = {
                id: `area-${Date.now()}`,
                name: newAreaName.trim(),
            };
            setAreas([...areas, newArea]);
            setNewAreaName("");
            setIsDialogOpen(false);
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
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Área
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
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
                                        value={newAreaName}
                                        onChange={(e) => setNewAreaName(e.target.value)}
                                        className="col-span-3"
                                        placeholder="ex: Recursos Humanos"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleAddArea} type="submit">Salvar Área</Button>
                            </DialogFooter>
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
                                <TableHead className="w-[150px]">ID da Área</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {areas.map((area) => (
                                <TableRow key={area.id}>
                                    <TableCell className="font-medium">{area.name}</TableCell>
                                    <TableCell className="text-muted-foreground">{area.id}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
