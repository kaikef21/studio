
"use client";

import { useState } from "react";
import { users as initialUsers, areas } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle } from "lucide-react";
import type { User } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export function UserManagement() {
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    // State for the new user form
    const [newUserName, setNewUserName] = useState("");
    const [newUserEmail, setNewUserEmail] = useState("");
    const [newUserAreaId, setNewUserAreaId] = useState("");


    const handleAddUser = () => {
        if (newUserName.trim() && newUserEmail.trim()) {
            const newUser: User = {
                id: `user-${Date.now()}`,
                name: newUserName.trim(),
                email: newUserEmail.trim(),
                areaId: newUserAreaId && newUserAreaId !== 'none' ? newUserAreaId : undefined,
                avatarUrl: `https://placehold.co/100x100`,
            };
            setUsers([...users, newUser]);
            setNewUserName("");
            setNewUserEmail("");
            setNewUserAreaId("");
            setIsDialogOpen(false);
        }
    };

    const getAreaName = (areaId?: string) => {
        if (!areaId) return <Badge variant="outline">Nenhuma</Badge>;
        const area = areas.find(a => a.id === areaId);
        if (!area) return <Badge variant="destructive">Desconhecida</Badge>;
        return <Badge variant={area.type === 'Viabilidade Industrial' ? 'secondary' : 'default'}>{area.name}</Badge>;
    }

    return (
        <Card>
            <CardHeader>
                 <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Usuários Registrados</CardTitle>
                        <CardDescription>Cadastre e gerencie os usuários do sistema.</CardDescription>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Usuário
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Adicionar Novo Usuário</DialogTitle>
                                <DialogDescription>
                                   Preencha os dados para criar um novo acesso.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="name" className="text-right">
                                        Nome
                                    </Label>
                                    <Input
                                        id="name"
                                        value={newUserName}
                                        onChange={(e) => setNewUserName(e.target.value)}
                                        className="col-span-3"
                                        placeholder="Nome Completo"
                                    />
                                </div>
                                 <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="email" className="text-right">
                                        Email
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={newUserEmail}
                                        onChange={(e) => setNewUserEmail(e.target.value)}
                                        className="col-span-3"
                                        placeholder="exemplo@alvoar.com"
                                    />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="area" className="text-right">
                                        Área
                                    </Label>
                                    <Select onValueChange={setNewUserAreaId} value={newUserAreaId}>
                                        <SelectTrigger className="col-span-3">
                                            <SelectValue placeholder="Selecione a área" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Nenhuma</SelectItem>
                                            {areas.map((area) => (
                                                <SelectItem key={area.id} value={area.id}>
                                                {area.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleAddUser} type="submit">Salvar Usuário</Button>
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
                                <TableHead>Nome</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Área</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>{getAreaName(user.areaId)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
