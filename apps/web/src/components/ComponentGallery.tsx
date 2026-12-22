import { useState } from 'react';
import { Check, ChevronRight, Heart, Search } from 'lucide-react';
import type { ListingStatus } from '@gobroker/shared';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Header,
  Input,
  LoadingState,
  OfflineState,
  PhoneField,
  Sidebar,
  StatusPill,
  SuccessState,
  Tabs,
} from './ui';

const statusExamples: ListingStatus[] = [
  'published',
  'pending-review',
  'rejected',
  'draft',
  'paused',
  'expired',
  'sold',
  'rented',
];

export function ComponentGallery() {
  const [selectedTab, setSelectedTab] = useState('mobile');
  const [phone, setPhone] = useState('');
  return (
    <div className="gallery-page">
      <Header />
      <div className="gallery-heading">
        <div>
          <span className="eyebrow">PHASE 1 · DESIGN SYSTEM</span>
          <h1>Component gallery</h1>
          <p>Reusable GoBroker components and interface states.</p>
        </div>
        <span className="sample-badge">Sample data</span>
      </div>
      <div className="gallery-layout">
        <Sidebar active="Overview" />
        <main className="gallery-content">
          <Card title="Buttons">
            <div className="gallery-row">
              <Button>Primary action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outlined</Button>
              <Button variant="subtle">Quiet</Button>
              <Button loading>Loading</Button>
              <Button disabled>Disabled</Button>
            </div>
          </Card>
          <Card title="Form controls">
            <div className="gallery-grid">
              <Input
                label="Email address"
                type="email"
                placeholder="name@example.com"
              />
              <Input
                label="Password"
                type="password"
                placeholder="Enter password"
                hint="Use at least 8 characters."
              />
              <Input
                label="Email with validation error"
                value="not-an-email"
                readOnly
                error="Enter a valid email address."
              />
              <Input
                label="Focused input"
                autoFocus
                placeholder="Visible focus ring"
              />
              <PhoneField value={phone} onChange={setPhone} />
              <PhoneField
                label="Phone with validation error"
                error="Enter a valid 10-digit mobile number."
              />
            </div>
          </Card>
          <Card title="Tabs">
            <Tabs
              label="Sign in method"
              items={[
                { id: 'mobile', label: 'Mobile (OTP)' },
                { id: 'email', label: 'Email & Password' },
              ]}
              value={selectedTab}
              onChange={setSelectedTab}
            />
            <p className="gallery-note">
              Selected:{' '}
              {selectedTab === 'mobile' ? 'Mobile (OTP)' : 'Email & Password'}
            </p>
          </Card>
          <Card title="Cards and status pills">
            <div className="gallery-row">
              <article className="property-sample-card">
                <div className="property-sample-image">
                  <span>Sample property photo</span>
                  <button aria-label="Save property">
                    <Heart size={18} />
                  </button>
                </div>
                <div className="property-sample-body">
                  <strong>₹82 L</strong>
                  <p>Spacious Apartment</p>
                  <span>Whitefield, Bengaluru · 2 BHK · 1,050 sq ft</span>
                  <StatusPill status="published" />
                </div>
              </article>
              <div className="status-list">
                {statusExamples.map((status) => (
                  <StatusPill key={status} status={status} />
                ))}
              </div>
            </div>
          </Card>
          <Card title="Interface states">
            <div className="state-grid">
              <LoadingState label="Loading properties…" />
              <SuccessState label="Your changes have been saved." />
              <EmptyState
                title="No saved properties"
                description="Save a property to find it here."
                action={
                  <Button variant="outline">
                    <Search size={16} />
                    Search properties
                    <ChevronRight size={16} />
                  </Button>
                }
              />
              <ErrorState
                title="We couldn’t load properties"
                description="The sample service returned an error."
                onRetry={() => undefined}
              />
              <OfflineState onRetry={() => undefined} />
            </div>
          </Card>
          <Card title="Inline feedback">
            <div className="gallery-row">
              <SuccessState label="OTP sent" />
              <span className="validation-example">
                <Check size={16} /> Validation passed
              </span>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
