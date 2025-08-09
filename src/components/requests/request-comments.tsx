
"use client"

import { useState } from 'react';
import type { RequestComment } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { Send, Loader2 } from 'lucide-react';
import { useUserContext } from '@/context/user-context';
import { ScrollArea } from '../ui/scroll-area';

interface RequestCommentsProps {
    comments: RequestComment[];
    onAddComment: (comment: string) => Promise<void>;
}

export function RequestComments({ comments, onAddComment }: RequestCommentsProps) {
    const [newComment, setNewComment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { currentUser } = useUserContext();

    const handleSubmit = async () => {
        if (!newComment.trim() || !currentUser) return;
        setIsSubmitting(true);
        await onAddComment(newComment);
        setNewComment("");
        setIsSubmitting(false);
    };

    const sortedComments = [...comments].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return (
        <Card>
            <CardHeader>
                <CardTitle>Comentários</CardTitle>
                <CardDescription>Discussão geral sobre a solicitação.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-64 pr-4">
                    <div className="space-y-6">
                        {sortedComments.length > 0 ? (
                             sortedComments.map(comment => (
                                <div key={comment.id} className="flex items-start gap-4">
                                    <Avatar className="h-10 w-10 border">
                                        <AvatarImage src={comment.user.avatarUrl} />
                                        <AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <div className="flex items-baseline gap-2">
                                            <p className="font-semibold">{comment.user.name}</p>
                                            <p className="text-xs text-muted-foreground">{new Date(comment.date).toLocaleString('pt-BR')}</p>
                                        </div>
                                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{comment.message}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center text-muted-foreground py-8">
                                <p>Nenhum comentário ainda.</p>
                                <p className="text-xs">Seja o primeiro a iniciar a conversa!</p>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
            <CardFooter className="flex-col items-start gap-2 pt-4 border-t">
                 <div className="w-full flex items-start gap-4">
                     <Avatar className="h-10 w-10 border mt-1">
                        <AvatarImage src={currentUser?.avatarUrl} />
                        <AvatarFallback>{currentUser?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className='w-full space-y-2'>
                        <Textarea 
                            placeholder="Escreva seu comentário aqui..." 
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            disabled={isSubmitting}
                        />
                        <div className="flex justify-end">
                            <Button size="sm" onClick={handleSubmit} disabled={isSubmitting || !newComment.trim()}>
                                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                Enviar
                            </Button>
                        </div>
                    </div>
                 </div>
            </CardFooter>
        </Card>
    );
}
