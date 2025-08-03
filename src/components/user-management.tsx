
"use client";

import { useState } from "react";
import { users as initialUsers, areas } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, PlusCircle } from "lucide-react";
import type { User } from "@/lib/types";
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


export function UserManagement() {
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isCreatingUser, setIsCreatingUser] = useState(false);
    const { currentUser } = useUserContext();
    const { toast } = useToast();

    // State for the new user form
    const [newUserName, setNewUserName] = useState("");
    const [newUserEmail, setNewUserEmail] = useState("");
    const [newUserPassword, setNewUserPassword] = useState("");
    const [newUserAreaId, setNewUserAreaId] = useState("");


    const handleAddUser = async () => {
        if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim()) {
            toast({
                variant: "destructive",
                title: "Campos Obrigatórios",
                description: "Por favor, preencha nome, e-mail e senha."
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
            // Em um app real, você não deveria criar o usuário no cliente desta forma
            // por motivos de segurança. O ideal seria usar uma Cloud Function.
            // Para este protótipo, estamos fazendo a criação aqui.
            // Note que não estamos logando o admin como o novo usuário.
            const tempApp = auth.app; // Usamos o app já inicializado
            const userCredential = await createUserWithEmailAndPassword(auth, newUserEmail, newUserPassword);

            // Agora, adicionamos o usuário à nossa lista local (que seria o Firestore em um app real)
            const newUser: User = {
                id: userCredential.user.uid,
                name: newUserName.trim(),
                email: newUserEmail.trim(),
                avatarUrl: `https://placehold.co/100x100`,
                roles: ['Solicitante'], // Todos os usuários criados são 'user' por padrão
            };

            if (newUserAreaId && newUserAreaId !== 'none') {
                newUser.areaId = newUserAreaId;
                if(newUserAreaId === 'area-8') { // Diretoria
                    newUser.roles.push('Diretor');
                } else {
                    newUser.roles.push('Avaliador');
                }
            }


            setUsers([...users, newUser]);

            toast({
                title: "Usuário Criado com Sucesso!",
                description: `${newUser.name} agora pode acessar o sistema.`,
            });
            
            // Limpar formulário e fechar dialog
            setNewUserName("");
            setNewUserEmail("");
            setNewUserPassword("");
            setNewUserAreaId("");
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
                    {currentUser?.roles.includes('SGI/Admin') && (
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
                                        <Label htmlFor="area" className="text-right">
                                            Área
                                        </Label>
                                        <Select onValueChange={setNewUserAreaId} value={newUserAreaId} disabled={isCreatingUser}>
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
                                <TableHead>Área</TableHead>
                                <TableHead>Perfis</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell>{user.email}</TableCell>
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

    