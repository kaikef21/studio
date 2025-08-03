
"use client";

import { useState } from "react";
import { users as initialUsers, areas, units } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, PlusCircle } from "lucide-react";
import type { User, UserRole } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useUserContext } from "@/context/user-context";
import { auth } from "@/lib/firebase";
import { createUserWithEmailAndPassword, AuthErrorCodes } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";


const userRoles: UserRole[] = ['SGI/Admin', 'Diretor', 'Avaliador', 'Solicitante'];

export function UserManagement() {
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isCreatingUser, setIsCreatingUser] = useState(false);
    const { currentUser, isLoading } = useUserContext();
    const { toast } = useToast();

    // State for the new user form
    const [newUserName, setNewUserName] = useState("");
    const [newUserEmail, setNewUserEmail] = useState("");
    const [newUserPassword, setNewUserPassword] = useState("");
    const [newUserAreaId, setNewUserAreaId] = useState("");
    const [newUserUnit, setNewUserUnit] = useState("");
    const [newUserRoles, setNewUserRoles] = useState<UserRole[]>([]);


    const handleAddUser = async () => {
        if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim() || newUserRoles.length === 0 || !newUserUnit) {
            toast({
                variant: "destructive",
                title: "Campos Obrigatórios",
                description: "Por favor, preencha todos os campos, incluindo perfil e unidade."
            });
            return;
        }
        if (newUserPassword.length < 6) {
             toast({
                variant: "destructive",
                title: "Senha Fraca",
                description: "A senha deve ter pelo menos 6 caracteres."
            });
            return;
        }

        setIsCreatingUser(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, newUserEmail, newUserPassword);

            const newUser: User = {
                id: userCredential.user.uid,
                name: newUserName.trim(),
                email: newUserEmail.trim(),
                avatarUrl: `https://placehold.co/100x100`,
                roles: newUserRoles,
                unit: newUserUnit
            };

            if (newUserAreaId && newUserAreaId !== 'none') {
                newUser.areaId = newUserAreaId;
            }


            setUsers([...users, newUser]);
            // Also update the master user list so other components can see it. This is a temporary solution for local data.
            // In a real app, this data would be fetched from a database.
            initialUsers.push(newUser); 

            toast({
                title: "Usuário Criado com Sucesso!",
                description: `${newUser.name} agora pode acessar o sistema.`,
            });
            
            // Limpar formulário e fechar dialog
            setNewUserName("");
            setNewUserEmail("");
            setNewUserPassword("");
            setNewUserAreaId("");
            setNewUserUnit("");
            setNewUserRoles([]);
            setIsDialogOpen(false);

        } catch (error: any) {
             console.error("Erro ao criar usuário:", error);
             let description = "Ocorreu um erro desconhecido. Tente novamente.";
             switch (error.code) {
                case AuthErrorCodes.EMAIL_EXISTS:
                    description = "Este e-mail já está em uso por outra conta.";
                    break;
                case AuthErrorCodes.INVALID_EMAIL:
                    description = "O formato do e-mail é inválido.";
                    break;
             }
             toast({
                variant: "destructive",
                title: "Falha ao Criar Usuário",
                description: description,
             });
        } finally {
            setIsCreatingUser(false);
        }
    };
    
    const handleRoleChange = (role: UserRole) => {
        setNewUserRoles(prev => 
            prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
        );
    }

    const getAreaName = (areaId?: string) => {
        if (!areaId) return <Badge variant="outline">N/A</Badge>;
        const area = areas.find(a => a.id === areaId);
        if (!area) return <Badge variant="destructive">Desconhecida</Badge>;
        return <Badge variant={area.type === 'Viabilidade Industrial' ? 'secondary' : 'default'}>{area.name}</Badge>;
    }

    if (isLoading) {
        return <Card><CardHeader><CardTitle>Carregando...</CardTitle></CardHeader></Card>;
    }

    return (
        <Card>
            <CardHeader>
                 <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Usuários Registrados</CardTitle>
                        <CardDescription>Cadastre e gerencie os usuários do sistema.</CardDescription>
                    </div>
                    {currentUser?.roles.includes('SGI/Admin') && (
                        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Usuário
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[480px]">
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
                                            disabled={isCreatingUser}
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
                                            disabled={isCreatingUser}
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="password" className="text-right">
                                            Senha
                                        </Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={newUserPassword}
                                            onChange={(e) => setNewUserPassword(e.target.value)}
                                            className="col-span-3"
                                            placeholder="Mínimo 6 caracteres"
                                            disabled={isCreatingUser}
                                        />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label className="text-right">
                                            Perfis
                                        </Label>
                                        <div className="col-span-3 flex flex-wrap gap-2">
                                             {userRoles.map(role => (
                                                <Button
                                                    key={role}
                                                    variant={newUserRoles.includes(role) ? "default" : "outline"}
                                                    size="sm"
                                                    onClick={() => handleRoleChange(role)}
                                                    disabled={isCreatingUser}
                                                >
                                                    {role}
                                                </Button>
                                             ))}
                                        </div>
                                    </div>
                                     <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="unit" className="text-right">
                                            Sede
                                        </Label>
                                        <Select onValueChange={setNewUserUnit} value={newUserUnit} disabled={isCreatingUser}>
                                            <SelectTrigger className="col-span-3">
                                                <SelectValue placeholder="Selecione a sede" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {units.map((unit) => (
                                                    <SelectItem key={unit} value={unit}>
                                                        {unit}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="area" className="text-right">
                                            Área
                                        </Label>
                                        <Select onValueChange={setNewUserAreaId} value={newUserAreaId} disabled={isCreatingUser}>
                                            <SelectTrigger className="col-span-3">
                                                <SelectValue placeholder="Selecione a área (opcional)" />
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
                                    <Button onClick={handleAddUser} type="submit" disabled={isCreatingUser}>
                                        {isCreatingUser && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Salvar Usuário
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nome</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Sede</TableHead>
                                <TableHead>Área</TableHead>
                                <TableHead>Perfis</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>{user.unit || 'N/A'}</TableCell>
                                    <TableCell>{getAreaName(user.areaId)}</TableCell>
                                    <TableCell>
                                        <div className="flex gap-1 flex-wrap">
                                            {user.roles.map(role => (
                                                <Badge key={role} variant={role === 'SGI/Admin' ? 'destructive' : 'secondary'}>
                                                    {role}
                                                </Badge>
                                            ))}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}

    