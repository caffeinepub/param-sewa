import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, Globe, MapPin, User, Building2 } from 'lucide-react';
import type { CampaignContact } from '../../backend';

interface OrganizationContactSectionProps {
  contact?: CampaignContact;
}

export default function OrganizationContactSection({ contact }: OrganizationContactSectionProps) {
  if (!contact) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Contact the Organization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            No contact information has been provided for this campaign. Please use the grievance form below to reach
            out to the campaign owner.
          </p>
        </CardContent>
      </Card>
    );
  }

  const hasAnyContact = contact.email || contact.phone || contact.website || contact.postalAddress;

  if (!hasAnyContact && !contact.contactPerson) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Contact the Organization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="font-medium">{contact.organizationName}</p>
            <p className="text-sm text-muted-foreground">
              No contact details have been provided. Please use the grievance form below to reach out.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Contact the Organization
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="font-semibold text-lg">{contact.organizationName}</p>
        </div>

        {contact.contactPerson && (
          <div className="flex items-start gap-3">
            <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Contact Person</p>
              <p className="text-sm text-muted-foreground">{contact.contactPerson}</p>
            </div>
          </div>
        )}

        {contact.email && (
          <div className="flex items-start gap-3">
            <Mail className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Email</p>
              <a href={`mailto:${contact.email}`} className="text-sm text-primary hover:underline">
                {contact.email}
              </a>
            </div>
          </div>
        )}

        {contact.phone && (
          <div className="flex items-start gap-3">
            <Phone className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Phone</p>
              <a href={`tel:${contact.phone}`} className="text-sm text-primary hover:underline">
                {contact.phone}
              </a>
            </div>
          </div>
        )}

        {contact.website && (
          <div className="flex items-start gap-3">
            <Globe className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Website</p>
              <a
                href={contact.website.startsWith('http') ? contact.website : `https://${contact.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline"
              >
                {contact.website}
              </a>
            </div>
          </div>
        )}

        {contact.postalAddress && (
          <div className="flex items-start gap-3">
            <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Address</p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{contact.postalAddress}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
