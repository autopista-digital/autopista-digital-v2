
'use client';

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users2, PlusCircle, MoreHorizontal } from "lucide-react";
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const initialTeamMembers = [
  {
    name: "Admin User",
    email: "admin@autopista.digital",
    role: "Admin",
    avatarId: "user-avatar-1",
  },
  {
    name: "Analyst User",
    email: "analyst@example.com",
    role: "Analyst",
    avatarId: "user-avatar-2",
  },
  {
    name: "Viewer User",
    email: "viewer@example.com",
    role: "Viewer",
    avatarId: "user-avatar-3",
  },
];

const roleVariantMap: { [key: string]: "default" | "secondary" | "outline" } = {
  Admin: "default",
  Analyst: "secondary",
  Viewer: "outline",
};

type Role = "Admin" | "Analyst" | "Viewer";
type TeamMember = {
  name: string;
  email: string;
  role: Role;
  avatarId: string;
};

export default function TeamPage() {
  const { toast } = useToast();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialTeamMembers);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  
  // State for Invite Dialog
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState<Role | "">("");

  // State for Edit Dialog
  const [isEditRoleDialogOpen, setIsEditRoleDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | "">("");

  const getUserAvatar = (avatarId: string) => {
    const image = PlaceHolderImages.find(img => img.id === avatarId);
    return image ? image.imageUrl : `https://picsum.photos/seed/${avatarId}/200/200`;
  }

  const handleRemoveMember = (email: string) => {
    setTeamMembers(teamMembers.filter(member => member.email !== email));
    toast({
        title: "Member Removed",
        description: `The user ${email} has been removed from the team.`,
    });
  };

  const handleOpenEditDialog = (member: TeamMember) => {
    setSelectedMember(member);
    setEditingRole(member.role);
    setIsEditRoleDialogOpen(true);
  };

  const handleUpdateRole = () => {
    if (!selectedMember || !editingRole) return;
    setTeamMembers(teamMembers.map(member => 
      member.email === selectedMember.email ? { ...member, role: editingRole as Role } : member
    ));
    toast({
        title: "Role Updated",
        description: `The role for ${selectedMember.email} has been updated to ${editingRole}.`,
    });
    setIsEditRoleDialogOpen(false);
    setSelectedMember(null);
  }

  const handleInviteMember = () => {
    if (!newMemberEmail || !newMemberRole) {
        toast({
            title: "Missing Information",
            description: "Please enter an email and select a role.",
            variant: "destructive",
        });
        return;
    }
    // Simulate adding a new member
    const newMember: TeamMember = {
        name: newMemberEmail.split('@')[0].replace('.', ' ').replace(/(?:^|\s)\S/g, a => a.toUpperCase()), // Create a name from email
        email: newMemberEmail,
        role: newMemberRole as Role,
        avatarId: `user-avatar-${Math.floor(Math.random() * 10) + 4}`, // Random avatar
    };

    setTeamMembers([...teamMembers, newMember]);
    toast({
        title: "Invitation Sent",
        description: `${newMemberEmail} has been invited to the team as a(n) ${newMemberRole}.`,
    });
    
    // Reset and close dialog
    setNewMemberEmail("");
    setNewMemberRole("");
    setIsInviteDialogOpen(false);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Users2 className="h-10 w-10 text-primary" />
            <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">
                Team Management
            </h1>
            <p className="text-muted-foreground">
                Invite and manage your team members and their roles.
            </p>
            </div>
        </div>
        <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Invite Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Invite a new member</DialogTitle>
              <DialogDescription>
                Enter the email address of the person you want to invite and assign them a role.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@company.com" 
                  className="col-span-3"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">
                  Role
                </Label>
                <Select value={newMemberRole} onValueChange={(value) => setNewMemberRole(value as Role)}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Analyst">Analyst</SelectItem>
                    <SelectItem value="Viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleInviteMember}>Send Invitation</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            The following users have access to this organization.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teamMembers.map((member) => (
                <TableRow key={member.email}>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={getUserAvatar(member.avatarId)} />
                        <AvatarFallback>
                          {member.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={roleVariantMap[member.role] || "secondary"}>
                      {member.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => handleOpenEditDialog(member)}>
                                Edit role
                            </DropdownMenuItem>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                                        Remove from team
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action will permanently remove {member.name} from the team.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleRemoveMember(member.email)}>
                                            Yes, remove
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Edit Role Dialog */}
      <Dialog open={isEditRoleDialogOpen} onOpenChange={setIsEditRoleDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Role for {selectedMember?.name}</DialogTitle>
              <DialogDescription>
                Select a new role for {selectedMember?.email}.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Select value={editingRole} onValueChange={(value) => setEditingRole(value as Role)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Analyst">Analyst</SelectItem>
                    <SelectItem value="Viewer">Viewer</SelectItem>
                  </SelectContent>
              </Select>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditRoleDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleUpdateRole}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
      </Dialog>
    </div>
  );
}
