
"use client";

import { useState, useEffect, useCallback } from "react";
import { db, auth } from "@/lib/firebase";
import { collection, getDocs, setDoc, doc, query, deleteDoc } from "firebase/firestore";
import { createUserWithEmailAndPassword, AuthErrorCodes } from "firebase/auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";
import type { User, UserRole, Area, DirectorateName } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { DIRECTORATES } from "@/lib/types";

const userRoles: UserRole[] = ['SGI/Admin', 'Diretor', 'Solicitante'];

interface Unit {
    id: string;
    name: string;
}

export function UserManagement() {
    const [users, setUsers] = useState<User[]>([]);
    const [areas, setAreas] = useState<Area[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isCreatingUser, setIsCreatingUser] = useState(false);
    const { toast } = useToast();

    // Form state
    const [newUserName, setNewUserName] = useState("");
    const [newUserEmail, setNewUserEmail] = useState("");
    const [newUserPassword, setNewUserPassword] = useState("");
    const [newUserAreaId, setNewUserAreaId] = useState("");
    const [newUserUnit, setNewUserUnit] = useState("");
    const [newUserRoles, setNewUserRoles] = useState<UserRole[]>(['Solicitante']);
    const [newUserJobTitle, setNewUserJobTitle] = useState<DirectorateName | string>("");


    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const usersQuery = query(collection(db, "users"));
            const areasQuery = query(collection(db, "areas"));
            const unitsQuery = query(collection(db, "units"));

            const [usersSnapshot, areasSnapshot, unitsSnapshot] = await Promise.all([
                getDocs(usersQuery),
                getDocs(areasQuery),
                getDocs(unitsQuery),
            ]);

            const usersList = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
            const areasList = areasSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Area));
            const unitsList = unitsSnapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name } as Unit));

            setUsers(usersList);
            setAreas(areasList);
            setUnits(unitsList);
        } catch (error) {
            console.error("Erro ao buscar dados: ", error);
            toast({ variant: "destructive", title: "Erro ao carregar dados", description: "Não foi possível buscar os dados do sistema." });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const resetForm = () => {
        setNewUserName("");
        setNewUserEmail("");
        setNewUserPassword("");
        setNewUserAreaId("");
        setNewUserUnit("");
        setNewUserRoles(['Solicitante']);
        setNewUserJobTitle("");
    };
    
    const handleAddUser = async () => {
        if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim() || newUserRoles.length === 0 || !newUserUnit) {
            toast({ variant: "destructive", title: "Campos Obrigatórios", description: "Por favor, preencha todos os campos." });
            return;
        }
        if (newUserPassword.length < 6) {
             toast({ variant: "destructive", title: "Senha Fraca", description: "A senha deve ter pelo menos 6 caracteres." });
            return;
        }
        if (newUserRoles.includes('Diretor') && !newUserJobTitle) {
            toast({ variant: "destructive", title: "Cargo Obrigatório", description: "O cargo é obrigatório para diretores." });
            return;
        }

        setIsCreatingUser(true);
        try {
            // 1. Create user in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, newUserEmail, newUserPassword);
            const firebaseUser = userCredential.user;

            // 2. Create user profile in Firestore
            const newUser: Omit<User, 'id'> = {
                name: newUserName.trim(),
                email: newUserEmail.trim(),
                avatarUrl: `https://placehold.co/100x100.png?text=${newUserName.trim().charAt(0)}`,
                roles: newUserRoles,
                unit: newUserUnit,
                jobTitle: newUserJobTitle,
                createdAt: new Date().toISOString(),
                activityHistory: [{ activity: 'Conta criada', timestamp: new Date().toISOString() }],
                ...(newUserAreaId && newUserAreaId !== 'none' && { areaId: newUserAreaId }),
            };

            await setDoc(doc(db, "users", firebaseUser.uid), newUser);
            
            // 3. Update local state and UI
            setUsers(prev => [...prev, { id: firebaseUser.uid, ...newUser }]);
            toast({ title: "Usuário Criado com Sucesso!", description: `${newUser.name} agora pode acessar o sistema.` });
            
            resetForm();
            setIsDialogOpen(false);
        } catch (error: any) {
             console.error("Erro ao criar usuário:", error);
             let description = "Ocorreu um erro desconhecido. Tente novamente.";
             if(error.code === AuthErrorCodes.EMAIL_EXISTS) {
                description = "Este e-mail já está em uso por outra conta.";
             } else if (error.code === AuthErrorCodes.INVALID_EMAIL) {
                description = "O formato do e-mail é inválido.";
             }
             toast({ variant: "destructive", title: "Falha ao Criar Usuário", description });
        } finally {
            setIsCreatingUser(false);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        // Note: This only deletes the Firestore record. For full deletion,
        // you would need a backend function to delete the Firebase Auth user.
        try {
            await deleteDoc(doc(db, "users", userId));
            setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
            toast({ title: "Usuário Excluído", description: "O perfil do usuário foi removido do banco de dados." });
        } catch (error) {
            console.error("Erro ao excluir usuário: ", error);
            toast({ variant: "destructive", title: "Erro ao Excluir", description: "Não foi possível remover o perfil do usuário." });
        }
    };
    
    const handleRoleChange = (role: UserRole) => {
        // 'Solicitante' is a base role and cannot be removed
        if (role === 'Solicitante') return;
        
        const updatedRoles = newUserRoles.includes(role) 
            ? newUserRoles.filter(r => r !== role) 
            : [...newUserRoles, role];

        setNewUserRoles(updatedRoles);
        
        // If 'Diretor' is not a role anymore, clear the job title
        if (!updatedRoles.includes('Diretor')) {
            setNewUserJobTitle("");
        }
    }

    const getAreaName = (areaId?: string) => {
        if (!areaId) return <Badge variant="outline">N/A</Badge>;
        const area = areas.find(a => a.id === areaId);
        if (!area) return <Badge variant="destructive">Desconhecida</Badge>;
        return <Badge variant={area.type === 'Viabilidade Industrial' ? 'secondary' : 'default'}>{area.name}</Badge>;
    }

    const isDirector = newUserRoles.includes('Diretor');

    return (
        <Card>
            <CardHeader>
                 <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Usuários Registrados</CardTitle>
                        <CardDescription>Cadastre e gerencie os usuários do sistema.</CardDescription>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild><Button><PlusCircle className="mr-2 h-4 w-4" /> Adicionar Usuário</Button></DialogTrigger>
                        <DialogContent className="sm:max-w-[480px]">
                            <DialogHeader>
                                <DialogTitle>Adicionar Novo Usuário</DialogTitle>
                                <DialogDescription>Preencha os dados para criar um novo acesso.</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="name" className="text-right">Nome</Label>
                                    <Input id="name" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} className="col-span-3" placeholder="Nome Completo" disabled={isCreatingUser} />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="email" className="text-right">Email</Label>
                                    <Input id="email" type="email" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} className="col-span-3" placeholder="exemplo@alvoar.com" disabled={isCreatingUser} />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="password" className="text-right">Senha</Label>
                                    <Input id="password" type="password" value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} className="col-span-3" placeholder="Mínimo 6 caracteres" disabled={isCreatingUser} />
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">Perfis</Label>
                                    <div className="col-span-3 flex flex-wrap gap-2">
                                         {userRoles.map(role => (
                                            <Button key={role} variant={newUserRoles.includes(role) ? "default" : "outline"} size="sm" onClick={() => handleRoleChange(role)} disabled={isCreatingUser || role === 'Solicitante'} className={role === 'Solicitante' ? 'cursor-not-allowed opacity-70' : ''}>
                                                {role}
                                            </Button>
                                         ))}
                                    </div>
                                </div>
                                {isDirector && (
                                     <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="jobTitle" className="text-right">Cargo/Diretoria</Label>
                                        <Select onValueChange={(value) => setNewUserJobTitle(value as DirectorateName)} value={newUserJobTitle} disabled={isCreatingUser}>
                                            <SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione a diretoria" /></SelectTrigger>
                                            <SelectContent>
                                                {DIRECTORATES.map((directorate) => <SelectItem key={directorate} value={directorate}>{directorate}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}
                                 <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="unit" className="text-right">Sede</Label>
                                    <Select onValueChange={setNewUserUnit} value={newUserUnit} disabled={isCreatingUser}>
                                        <SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione a sede" /></SelectTrigger>
                                        <SelectContent>
                                            {units.map((unit) => <SelectItem key={unit.id} value={unit.name}>{unit.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="area" className="text-right">Área</Label>
                                    <Select onValueChange={setNewUserAreaId} value={newUserAreaId} disabled={isCreatingUser}>
                                        <SelectTrigger className="col-span-3"><SelectValue placeholder="Selecione a área (obrigatório para avaliadores)" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">Nenhuma</SelectItem>
                                            {areas.map((area) => <SelectItem key={area.id} value={area.id}>{area.name}</SelectItem>)}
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
                                    <TableHead>Nome</TableHead>
                                    <TableHead>Email</TableHead>
                                     <TableHead>Cargo/Diretoria</TableHead>
                                    <TableHead>Sede</TableHead>
                                    <TableHead>Área</TableHead>
                                    <TableHead>Perfis</TableHead>
                                    <TableHead className="text-right">Ações</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="font-medium">{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>{user.jobTitle || 'N/A'}</TableCell>
                                        <TableCell>{user.unit || 'N/A'}</TableCell>
                                        <TableCell>{getAreaName(user.areaId)}</TableCell>
                                        <TableCell>
                                            <div className="flex gap-1 flex-wrap">
                                                {user.roles.map(role => (
                                                    <Badge key={role} variant={role === 'SGI/Admin' ? 'destructive' : role === 'Diretor' ? 'default' : 'secondary'}>
                                                        {role}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                        <span className="sr-only">Excluir Usuário</span>
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Esta ação não pode ser desfeita. Isso removerá o perfil do usuário do banco de dados, mas não excluirá a conta de autenticação.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteUser(user.id)} className="bg-destructive hover:bg-destructive/90">
                                                            Excluir
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

    