
"use client";

import { useState } from "react";
import { units as initialUnits } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle } from "lucide-react";

export function UnitManagement() {
    const [units, setUnits] = useState<string[]>(initialUnits);
    const [newUnitName, setNewUnitName] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleAddUnit = () => {
        if (newUnitName.trim()) {
            setUnits([...units, newUnitName.trim()]);
            setNewUnitName("");
            setIsDialogOpen(false);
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
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Unidade
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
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
                                        value={newUnitName}
                                        onChange={(e) => setNewUnitName(e.target.value)}
                                        className="col-span-3"
                                        placeholder="ex: Alvoar São Paulo"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleAddUnit} type="submit">Salvar Unidade</Button>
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
                                <TableHead>Nome da Unidade</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {units.map((unit) => (
                                <TableRow key={unit}>
                                    <TableCell className="font-medium">{unit}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
