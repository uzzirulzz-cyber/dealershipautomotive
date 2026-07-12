'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Settings, Building, Shield, Mail, Plus, Edit, Trash2, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

export default function AdminSettings() {
  const [companyName, setCompanyName] = useState('Friends Motor Private Limited');
  const [email, setEmail] = useState('info@friendsmotor.pk');
  const [phone, setPhone] = useState('+92 300 1234567');
  const [address, setAddress] = useState('Gulberg III, Lahore, Punjab, Pakistan');
  const [website, setWebsite] = useState('https://friendsmotor.pk');
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [branches, setBranches] = useState([
    { id: '1', name: 'Gulberg Main Branch', address: 'Gulberg III, Lahore', city: 'Lahore', manager: 'Ahmed Khan', isMain: true, status: 'active' },
    { id: '2', name: 'DHA Branch', address: 'DHA Phase 5, Lahore', city: 'Lahore', manager: 'Bilal Ahmed', isMain: false, status: 'active' },
    { id: '3', name: 'Islamabad Branch', address: 'Blue Area, Islamabad', city: 'Islamabad', manager: 'Kamran Shah', isMain: false, status: 'active' },
    { id: '4', name: 'Karachi Branch', address: 'Clifton, Karachi', city: 'Karachi', manager: 'Tariq Mehmood', isMain: false, status: 'active' },
  ]);
  const [addBranch, setAddBranch] = useState(false);

  const saveCompany = () => toast.success('Company profile saved');
  const saveSecurity = () => toast.success('Security settings saved');

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">System Settings</h1>
        <p className="text-sm text-muted-foreground">Configure your platform settings</p>
      </div>

      <Tabs defaultValue="company">
        <TabsList className="flex-wrap">
          <TabsTrigger value="company"><Building className="h-4 w-4 mr-1" /> Company</TabsTrigger>
          <TabsTrigger value="branches"><Globe className="h-4 w-4 mr-1" /> Branches</TabsTrigger>
          <TabsTrigger value="security"><Shield className="h-4 w-4 mr-1" /> Security</TabsTrigger>
          <TabsTrigger value="email"><Mail className="h-4 w-4 mr-1" /> Email</TabsTrigger>
        </TabsList>

        <TabsContent value="company" className="space-y-6 mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Company Profile</CardTitle><CardDescription>Update your company information</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>Company Name</Label><Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} /></div>
                <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
                <div><Label>Website</Label><Input value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
                <div className="md:col-span-2"><Label>Address</Label><Textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>Tax Number (NTN)</Label><Input placeholder="1234567-8" /></div>
                <div><Label>Currency</Label><Input value="PKR" disabled /></div>
              </div>
              <Button onClick={saveCompany}>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branches" className="space-y-6 mt-6">
          <div className="flex justify-end">
            <Dialog open={addBranch} onOpenChange={setAddBranch}>
              <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> Add Branch</Button></DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader><DialogTitle>Add Branch</DialogTitle></DialogHeader>
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setAddBranch(false); toast.success('Branch added'); }}>
                  <div><Label>Branch Name</Label><Input placeholder="Branch name" required /></div>
                  <div><Label>Address</Label><Input placeholder="Full address" required /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>City</Label><Input placeholder="City" required /></div>
                    <div><Label>Manager</Label><Input placeholder="Manager name" /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Phone</Label><Input placeholder="+92 300 0000000" /></div>
                    <div><Label>Email</Label><Input type="email" placeholder="branch@friendsmotor.pk" /></div>
                  </div>
                  <Button type="submit" className="w-full">Add Branch</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>Branch</TableHead><TableHead>City</TableHead><TableHead>Manager</TableHead>
                    <TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {branches.map(b => (
                      <TableRow key={b.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{b.name}</p>
                            {b.isMain && <Badge variant="default" className="text-xs">Main</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground">{b.address}</p>
                        </TableCell>
                        <TableCell>{b.city}</TableCell>
                        <TableCell className="text-sm">{b.manager}</TableCell>
                        <TableCell><Badge variant="secondary">{b.status}</Badge></TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="sm" variant="ghost"><Edit className="h-4 w-4" /></Button>
                            <Button size="sm" variant="ghost"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Security Settings</CardTitle><CardDescription>Configure authentication and security options</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div><p className="font-medium">Two-Factor Authentication</p><p className="text-sm text-muted-foreground">Require 2FA for all admin accounts</p></div>
                <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="font-medium">Session Timeout (minutes)</p><p className="text-sm text-muted-foreground">Auto-logout after inactivity</p></div>
                <Input type="number" value={sessionTimeout} onChange={(e) => setSessionTimeout(e.target.value)} className="w-24" />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="font-medium">API Rate Limiting</p><p className="text-sm text-muted-foreground">Limit API requests per minute</p></div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="font-medium">Audit Logging</p><p className="text-sm text-muted-foreground">Log all user actions</p></div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="font-medium">Daily Backups</p><p className="text-sm text-muted-foreground">Automatic daily database backup</p></div>
                <Switch defaultChecked />
              </div>
              <Button onClick={saveSecurity}>Save Security Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="space-y-6 mt-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Email Configuration</CardTitle><CardDescription>Set up email templates and SMTP settings</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>SMTP Host</Label><Input placeholder="smtp.example.com" /></div>
                <div><Label>SMTP Port</Label><Input placeholder="587" /></div>
                <div><Label>SMTP Username</Label><Input placeholder="user@example.com" /></div>
                <div><Label>SMTP Password</Label><Input type="password" placeholder="••••••••" /></div>
                <div><Label>From Email</Label><Input placeholder="noreply@friendsmotor.pk" /></div>
                <div><Label>From Name</Label><Input placeholder="Friends Motor" /></div>
              </div>
              <Button onClick={() => toast.success('Email settings saved')}>Save Email Settings</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Email Templates</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {['Welcome Email', 'Order Confirmation', 'Rental Booking', 'Password Reset', 'Invoice Receipt'].map(t => (
                  <div key={t} className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                    <span className="font-medium text-sm">{t}</span>
                    <Button size="sm" variant="ghost">Edit</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}