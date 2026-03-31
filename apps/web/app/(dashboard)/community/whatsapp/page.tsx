// app/(dashboard)/community/whatsapp/page.tsx
// WhatsApp messaging interface for teachers

'use client';

import React, { useState } from 'react';
import { useWhatsApp } from '@/lib/whatsapp/hooks/use-whatsapp';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Phone, 
  Send, 
  Users, 
  MessageSquare, 
  CheckCircle, 
  Wifi, 
  WifiOff,
  Loader2,
  Plus,
  Trash2
} from 'lucide-react';

// Default templates for teachers
const DEFAULT_TEMPLATES = [
  {
    name: 'lesson_reminder',
    displayName: 'Lesson Reminder',
    description: 'Remind parents about upcoming class',
    parameters: ['student_name', 'subject', 'date_time'],
  },
  {
    name: 'homework_due',
    displayName: 'Homework Due',
    description: 'Alert about upcoming assignment deadline',
    parameters: ['subject', 'due_date'],
  },
  {
    name: 'payment_reminder',
    displayName: 'Payment Reminder',
    description: 'Remind about pending fees',
    parameters: ['amount', 'due_date'],
  },
  {
    name: 'announcement',
    displayName: 'General Announcement',
    description: 'Share general updates with parents',
    parameters: ['message'],
  },
  {
    name: 'attendance_alert',
    displayName: 'Attendance Alert',
    description: 'Notify about absent student',
    parameters: ['student_name', 'date'],
  },
];

// Mock contacts - in real app, load from database
const MOCK_CONTACTS = [
  { id: '1', name: 'Sarah Johnson', phone: '+27123456789', student: 'Emma Johnson' },
  { id: '2', name: 'Michael Brown', phone: '+27987654321', student: 'James Brown' },
  { id: '3', name: 'Lisa Davis', phone: '+27555123456', student: 'Sophia Davis' },
];

export default function WhatsAppPage() {
  const [apiConfig] = useState({
    apiKey: process.env.NEXT_PUBLIC_WHATSAPP_API_KEY || '',
    phoneNumberId: process.env.NEXT_PUBLIC_WHATSAPP_PHONE_ID || '',
    businessAccountId: process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_ID || '',
  });

  const {
    isOnline,
    pendingCount,
    isLoading,
    error,
    templates,
    sendMessage,
    broadcast,
  } = useWhatsApp(apiConfig);

  const [activeTab, setActiveTab] = useState('single');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [parameters, setParameters] = useState<Record<string, string>>({});
  const [singlePhone, setSinglePhone] = useState('');
  const [messageText, setMessageText] = useState('');
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [broadcastResults, setBroadcastResults] = useState<any>(null);

  const currentTemplate = DEFAULT_TEMPLATES.find(t => t.name === selectedTemplate);

  const handleSendSingle = async () => {
    if (!singlePhone || (!selectedTemplate && !messageText)) return;

    try {
      if (selectedTemplate && currentTemplate) {
        await sendMessage({
          to: singlePhone,
          template: {
            name: selectedTemplate,
            language: { code: 'en' },
            components: [{
              type: 'body',
              parameters: currentTemplate.parameters.map(key => ({
                type: 'text',
                text: parameters[key] || '',
              })),
            }],
          },
        });
      } else {
        await sendMessage({
          to: singlePhone,
          text: messageText,
        });
      }

      // Reset form
      setSinglePhone('');
      setMessageText('');
      setParameters({});
      setSelectedTemplate('');
      alert('Message sent successfully!');
    } catch (err) {
      alert('Failed to send message: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const handleBroadcast = async () => {
    if (selectedContacts.length === 0 || !selectedTemplate) return;

    const phones = MOCK_CONTACTS
      .filter(c => selectedContacts.includes(c.id))
      .map(c => c.phone);

    try {
      const results = await broadcast({
        recipients: phones,
        templateName: selectedTemplate,
        parameters,
      });

      setBroadcastResults(results);
      setSelectedContacts([]);
      setParameters({});
    } catch (err) {
      alert('Broadcast failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const toggleContact = (id: string) => {
    setSelectedContacts(prev => 
      prev.includes(id) 
        ? prev.filter(c => c !== id)
        : [...prev, id]
    );
  };

  const selectAllContacts = () => {
    setSelectedContacts(MOCK_CONTACTS.map(c => c.id));
  };

  const clearAllContacts = () => {
    setSelectedContacts([]);
  };

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
              <Phone className="h-8 w-8 text-primary" />
              WhatsApp Messaging
            </h1>
            <p className="text-muted-foreground">
              Send messages to parents and students via WhatsApp Business
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isOnline ? (
              <Badge variant="default" className="flex items-center gap-1">
                <Wifi className="h-3 w-3" />
                Online
              </Badge>
            ) : (
              <Badge variant="destructive" className="flex items-center gap-1">
                <WifiOff className="h-3 w-3" />
                Offline
              </Badge>
            )}
            {pendingCount > 0 && (
              <Badge variant="secondary">
                {pendingCount} pending
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="mb-6 border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">Error: {error}</p>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="single" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Single Message
          </TabsTrigger>
          <TabsTrigger value="broadcast" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Broadcast
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Templates
          </TabsTrigger>
        </TabsList>

        {/* Single Message Tab */}
        <TabsContent value="single">
          <Card>
            <CardHeader>
              <CardTitle>Send Single Message</CardTitle>
              <CardDescription>
                Send a personalized message to a parent or student
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Phone Number */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Phone Number</label>
                <Input
                  placeholder="+27 12 345 6789"
                  value={singlePhone}
                  onChange={(e) => setSinglePhone(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Include country code (e.g., +27 for South Africa)
                </p>
              </div>

              {/* Template Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Message Template (Optional)</label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a template or use custom message" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Custom Message</SelectItem>
                    {DEFAULT_TEMPLATES.map((template) => (
                      <SelectItem key={template.name} value={template.name}>
                        {template.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Template Parameters */}
              {currentTemplate && (
                <div className="space-y-4 p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium">Template Parameters</p>
                  <p className="text-xs text-muted-foreground">{currentTemplate.description}</p>
                  {currentTemplate.parameters.map((param) => (
                    <div key={param} className="space-y-1">
                      <label className="text-xs font-medium capitalize">
                        {param.replace('_', ' ')}
                      </label>
                      <Input
                        placeholder={`Enter ${param.replace('_', ' ')}`}
                        value={parameters[param] || ''}
                        onChange={(e) => setParameters(prev => ({ ...prev, [param]: e.target.value }))}
                        className="text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Custom Message */}
              {!selectedTemplate && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Custom Message</label>
                  <Textarea
                    placeholder="Type your message here..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    rows={4}
                  />
                </div>
              )}

              {/* Send Button */}
              <Button 
                onClick={handleSendSingle}
                disabled={isLoading || !singlePhone || (!selectedTemplate && !messageText)}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Broadcast Tab */}
        <TabsContent value="broadcast">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Contacts List */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Select Recipients</CardTitle>
                    <CardDescription>
                      {selectedContacts.length} of {MOCK_CONTACTS.length} selected
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={selectAllContacts}>
                      All
                    </Button>
                    <Button variant="outline" size="sm" onClick={clearAllContacts}>
                      None
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {MOCK_CONTACTS.map((contact) => (
                    <div
                      key={contact.id}
                      className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedContacts.includes(contact.id)
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-muted'
                      }`}
                      onClick={() => toggleContact(contact.id)}
                    >
                      <div className="flex-1">
                        <p className="font-medium">{contact.name}</p>
                        <p className="text-sm text-muted-foreground">{contact.phone}</p>
                        <p className="text-xs text-muted-foreground">Student: {contact.student}</p>
                      </div>
                      {selectedContacts.includes(contact.id) && (
                        <CheckCircle className="h-5 w-5 text-primary" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Message Configuration */}
            <Card>
              <CardHeader>
                <CardTitle>Message</CardTitle>
                <CardDescription>Configure your broadcast message</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Template Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Template *</label>
                  <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a template" />
                    </SelectTrigger>
                    <SelectContent>
                      {DEFAULT_TEMPLATES.map((template) => (
                        <SelectItem key={template.name} value={template.name}>
                          {template.displayName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Template Parameters */}
                {currentTemplate && (
                  <div className="space-y-4 p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">{currentTemplate.description}</p>
                    {currentTemplate.parameters.map((param) => (
                      <div key={param} className="space-y-1">
                        <label className="text-xs font-medium capitalize">
                          {param.replace('_', ' ')}
                        </label>
                        <Input
                          placeholder={`Enter ${param.replace('_', ' ')}`}
                          value={parameters[param] || ''}
                          onChange={(e) => setParameters(prev => ({ ...prev, [param]: e.target.value }))}
                          className="text-sm"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Broadcast Button */}
                <Button
                  onClick={handleBroadcast}
                  disabled={isLoading || selectedContacts.length === 0 || !selectedTemplate}
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Broadcasting...
                    </>
                  ) : (
                    <>
                      <Users className="h-4 w-4 mr-2" />
                      Broadcast to {selectedContacts.length} Recipients
                    </>
                  )}
                </Button>

                {/* Results */}
                {broadcastResults && (
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="font-medium mb-2">Broadcast Results</p>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>{broadcastResults.sent} sent</span>
                      </div>
                      {broadcastResults.failed > 0 && (
                        <div className="flex items-center gap-2">
                          <Trash2 className="h-4 w-4 text-red-500" />
                          <span>{broadcastResults.failed} failed</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Message Templates</CardTitle>
              <CardDescription>
                Pre-approved templates for WhatsApp messaging
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {DEFAULT_TEMPLATES.map((template) => (
                  <Card key={template.name} className="border-muted">
                    <CardContent className="pt-6">
                      <h3 className="font-semibold mb-1">{template.displayName}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {template.description}
                      </p>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">Parameters:</p>
                        <div className="flex flex-wrap gap-2">
                          {template.parameters.map((param) => (
                            <Badge key={param} variant="secondary" className="text-xs">
                              {param.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
