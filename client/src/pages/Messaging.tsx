import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Mail, Send, Inbox, SendHorizontal, Users, Plus, Check, CheckCheck, Clock, Reply, MessageSquare } from "lucide-react";

export default function Messaging() {
  const [activeTab, setActiveTab] = useState("inbox");
  const [showCompose, setShowCompose] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [replyContent, setReplyContent] = useState("");

  const [composeForm, setComposeForm] = useState({
    recipientId: 0,
    subject: "",
    content: "",
  });

  const { data: inbox, refetch: refetchInbox } = trpc.messaging.getInbox.useQuery();
  const { data: sent, refetch: refetchSent } = trpc.messaging.getSent.useQuery();
  const { data: users } = trpc.messaging.getUsers.useQuery();
  const { data: unreadCount } = trpc.messaging.getUnreadCount.useQuery();

  const sendMessage = trpc.messaging.send.useMutation({
    onSuccess: () => {
      toast.success("Message envoyé");
      setShowCompose(false);
      setComposeForm({ recipientId: 0, subject: "", content: "" });
      refetchSent();
    },
    onError: () => toast.error("Erreur lors de l'envoi"),
  });

  const markAsRead = trpc.messaging.markAsRead.useMutation({
    onSuccess: () => {
      refetchInbox();
    },
  });

  const handleSelectMessage = (message: any) => {
    setSelectedMessage(message);
    if (!message.readAt && activeTab === "inbox") {
      markAsRead.mutate({ id: message.id });
    }
  };

  const handleReply = () => {
    if (selectedMessage && replyContent) {
      sendMessage.mutate({
        recipientId: selectedMessage.senderId,
        subject: `Re: ${selectedMessage.subject || 'Sans objet'}`,
        content: replyContent,
        parentMessageId: selectedMessage.id,
      });
      setReplyContent("");
    }
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';
  };

  const messages = activeTab === "inbox" ? inbox : sent;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="relative h-48 rounded-xl overflow-hidden">
          <img src="/images/messaging.webp" alt="Messagerie" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-cyan-600/40 flex items-center justify-between px-8">
            <div className="text-white">
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Mail className="h-8 w-8" />
                Messagerie Interne
              </h1>
              <p className="text-lg opacity-90 mt-2">Communication entre agents du Gouvernorat</p>
            </div>
            <div className="flex items-center gap-4">
              {unreadCount && unreadCount > 0 && (
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  {unreadCount} non lu{unreadCount > 1 ? 's' : ''}
                </Badge>
              )}
              <Dialog open={showCompose} onOpenChange={setShowCompose}>
                <DialogTrigger asChild>
                  <Button size="lg" variant="secondary">
                    <Plus className="h-5 w-5 mr-2" /> Nouveau Message
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Nouveau Message</DialogTitle>
                    <DialogDescription>Envoyer un message à un collègue</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Destinataire *</Label>
                      <Select value={composeForm.recipientId.toString()} onValueChange={(v) => setComposeForm({ ...composeForm, recipientId: parseInt(v) })}>
                        <SelectTrigger><SelectValue placeholder="Sélectionner un destinataire" /></SelectTrigger>
                        <SelectContent>
                          {users?.map((user: any) => (
                            <SelectItem key={user.id} value={user.id.toString()}>
                              {user.name || user.email}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Objet</Label>
                      <Input value={composeForm.subject} onChange={(e) => setComposeForm({ ...composeForm, subject: e.target.value })} placeholder="Objet du message" />
                    </div>
                    <div>
                      <Label>Message *</Label>
                      <Textarea rows={6} value={composeForm.content} onChange={(e) => setComposeForm({ ...composeForm, content: e.target.value })} placeholder="Votre message..." />
                    </div>
                    <Button className="w-full" onClick={() => sendMessage.mutate(composeForm)} disabled={!composeForm.recipientId || !composeForm.content}>
                      <Send className="h-4 w-4 mr-2" /> Envoyer
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Message List */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full">
                  <TabsTrigger value="inbox" className="flex-1">
                    <Inbox className="h-4 w-4 mr-2" /> Boîte de réception
                  </TabsTrigger>
                  <TabsTrigger value="sent" className="flex-1">
                    <SendHorizontal className="h-4 w-4 mr-2" /> Envoyés
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[500px]">
                {messages?.map((message: any) => (
                  <div
                    key={message.id}
                    className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${
                      selectedMessage?.id === message.id ? 'bg-muted' : ''
                    } ${!message.readAt && activeTab === 'inbox' ? 'bg-blue-50' : ''}`}
                    onClick={() => handleSelectMessage(message)}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {getInitials(activeTab === 'inbox' ? message.senderName : message.recipientName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className={`font-medium truncate ${!message.readAt && activeTab === 'inbox' ? 'text-primary' : ''}`}>
                            {activeTab === 'inbox' ? message.senderName : message.recipientName}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            {new Date(message.createdAt).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                        <p className={`text-sm truncate ${!message.readAt && activeTab === 'inbox' ? 'font-medium' : 'text-muted-foreground'}`}>
                          {message.subject || 'Sans objet'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate mt-1">
                          {message.content}
                        </p>
                      </div>
                      {!message.readAt && activeTab === 'inbox' && (
                        <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                      )}
                    </div>
                  </div>
                ))}
                {(!messages || messages.length === 0) && (
                  <div className="p-8 text-center text-muted-foreground">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucun message</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Message Detail */}
          <Card className="lg:col-span-2">
            {selectedMessage ? (
              <>
                <CardHeader className="border-b">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary text-lg">
                          {getInitials(activeTab === 'inbox' ? selectedMessage.senderName : selectedMessage.recipientName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">
                          {selectedMessage.subject || 'Sans objet'}
                        </CardTitle>
                        <CardDescription>
                          {activeTab === 'inbox' ? 'De' : 'À'}: {activeTab === 'inbox' ? selectedMessage.senderName : selectedMessage.recipientName}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      {new Date(selectedMessage.createdAt).toLocaleString('fr-FR')}
                      {selectedMessage.readAt && (
                        <CheckCheck className="h-4 w-4 text-blue-500 ml-2" />
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="prose prose-sm max-w-none mb-6">
                    <p className="whitespace-pre-wrap">{selectedMessage.content}</p>
                  </div>
                  
                  {activeTab === 'inbox' && (
                    <div className="border-t pt-6">
                      <Label className="mb-2 block">Répondre</Label>
                      <Textarea
                        rows={4}
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Votre réponse..."
                        className="mb-3"
                      />
                      <Button onClick={handleReply} disabled={!replyContent}>
                        <Reply className="h-4 w-4 mr-2" /> Répondre
                      </Button>
                    </div>
                  )}
                </CardContent>
              </>
            ) : (
              <CardContent className="h-[600px] flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <Mail className="h-16 w-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">Sélectionnez un message pour le lire</p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
