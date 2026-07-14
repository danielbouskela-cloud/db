'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function ModalDemo() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [type, setType] = React.useState<'default' | 'long' | 'destructive'>('default');

  return (
    <div className="flex flex-wrap gap-4">
      <Button
        onClick={() => {
          setType('default');
          setIsOpen(true);
        }}
      >
        Open Modal
      </Button>

      <Button
        variant="outline"
        onClick={() => {
          setType('long');
          setIsOpen(true);
        }}
      >
        Open Long Content Modal
      </Button>

      <Button
        variant="destructive"
        onClick={() => {
          setType('destructive');
          setIsOpen(true);
        }}
      >
        Open Destructive Modal
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={
          type === 'destructive'
            ? 'Delete Account'
            : type === 'long'
              ? 'Terms of Service'
              : 'Confirm Action'
        }
        description={
          type === 'destructive'
            ? 'Are you sure you want to delete your account? This action cannot be undone.'
            : 'Please review the details before proceeding.'
        }
        primaryAction={{
          label: type === 'destructive' ? 'Delete' : 'Confirm',
          onClick: () => setIsOpen(false),
          variant: type === 'destructive' ? 'destructive' : 'default',
        }}
        secondaryAction={{
          label: 'Cancel',
          onClick: () => setIsOpen(false),
        }}
      >
        {type === 'long' ? (
          <div className="space-y-4">
            <p>Here is some long content to test scrolling behavior within the modal.</p>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
              incididunt ut labore et dolore magna aliqua.
            </p>
            <p>
              Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex
              ea commodo consequat.
            </p>
            <p>
              Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat
              nulla pariatur.
            </p>
            <p>
              Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt
              mollit anim id est laborum.
            </p>
            <p>Repeat...</p>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor
              incididunt ut labore et dolore magna aliqua.
            </p>
            <p>
              Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex
              ea commodo consequat.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-orange-200 bg-orange-50 p-8 text-orange-800">
            <span className="font-mono text-sm">Slot Content</span>
          </div>
        )}
      </Modal>
    </div>
  );
}
