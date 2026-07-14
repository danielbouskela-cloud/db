import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Banner } from '@/components/ui/banner';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { HelperText } from '@/components/ui/helper-text';
import { IconButton } from '@/components/ui/icon-button';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Cloud,
  CreditCard,
  Github,
  LifeBuoy,
  Mail,
  MessageSquare,
  PlusCircle,
  Settings,
  User,
  UserPlus,
  CheckCircle,
  Plus,
} from 'lucide-react';
import { ModalDemo } from './_components/modal-demo';
import { Logo } from '@/components/ui/logo';
import { Illustrations } from '@/components/ui/illustrations';
import { FeedbackState } from '@/components/ui/feedback-state';

export default function DesignSystemPage() {
  return (
    <div className="container mx-auto space-y-10 py-10">
      <h1 className="text-3xl font-bold">Design System Verification</h1>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Logo</h2>
        <div className="space-y-6">
          <div>
            <h3 className="mb-4 text-lg font-medium">Symbol</h3>
            <div className="flex items-center gap-8">
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Default</span>
                <div className="rounded-lg border p-4">
                  <Logo type="Symbol" inverse={false} />
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Inverse</span>
                <div className="rounded-lg bg-black p-4">
                  <Logo type="Symbol" inverse={true} />
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-medium">Logotype</h3>
            <div className="flex items-center gap-8">
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Default</span>
                <div className="rounded-lg border p-4">
                  <Logo type="Logotype" inverse={false} />
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Inverse</span>
                <div className="rounded-lg bg-black p-4">
                  <Logo type="Logotype" inverse={true} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Feedback States</h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <h3 className="text-center text-lg font-medium">Error (Mobile)</h3>
            <div className="bg-background relative mx-auto flex min-h-[300px] max-w-[375px] items-center justify-center rounded-lg border p-4">
              <FeedbackState type="error" platform="mobile" showPrimaryButton />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-center text-lg font-medium">Empty (Mobile)</h3>
            <div className="bg-background relative mx-auto flex min-h-[300px] max-w-[375px] items-center justify-center rounded-lg border p-4">
              <FeedbackState type="empty" platform="mobile" showPrimaryButton={false} />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-center text-lg font-medium">404 (Mobile)</h3>
            <div className="bg-background relative mx-auto flex min-h-[300px] max-w-[375px] items-center justify-center rounded-lg border p-4">
              <FeedbackState type="404" platform="mobile" />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Button</h2>
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Default (Primary)</h3>
          <div className="flex flex-wrap items-center gap-4">
            <Button>Default</Button>
            <Button variant="positive">Positive</Button>
            <Button variant="negative">Negative</Button>
            <Button disabled>Disabled</Button>
          </div>

          <h3 className="text-lg font-medium">Secondary</h3>
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="outline">Default</Button>
            <Button variant="positive">Positive</Button>
            <Button variant="negative">Negative</Button>
            <Button variant="outline" disabled>
              Disabled
            </Button>
          </div>

          <h3 className="text-lg font-medium">Tertiary (Ghost/Link)</h3>
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="ghost">Default</Button>
            <Button variant="positive">Positive</Button>
            <Button variant="negative">Negative</Button>
            <Button variant="ghost" disabled>
              Disabled
            </Button>
          </div>

          <h3 className="text-lg font-medium">Sizes</h3>
          <div className="flex flex-wrap items-end gap-4">
            <Button size="sm">Small</Button>
            <Button size="default">Medium</Button>
            <Button size="lg">Large</Button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Badge</h2>
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Solid (Strong)</h3>
          <div className="flex flex-wrap gap-4">
            <Badge>Default</Badge>
            <Badge strong>Default Explicit</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="disabled">Disabled</Badge>
          </div>
          <div className="flex flex-wrap gap-4">
            <Badge variant="success">Success</Badge>
            <Badge variant="success" icon={<CheckCircle className="h-3 w-3" />}>
              Success Icon
            </Badge>
            <Badge variant="info">Info</Badge>
            <Badge variant="critical">Critical</Badge>
            <Badge variant="caution">Caution</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="magic">Magic</Badge>
          </div>

          <h3 className="text-lg font-medium">Subtle (Weak)</h3>
          <div className="flex flex-wrap gap-4">
            <Badge strong={false}>Default</Badge>
            <Badge variant="success" strong={false}>
              Success
            </Badge>
            <Badge variant="info" strong={false}>
              Info
            </Badge>
            <Badge variant="critical" strong={false}>
              Critical
            </Badge>
            <Badge variant="caution" strong={false}>
              Caution
            </Badge>
            <Badge variant="warning" strong={false}>
              Warning
            </Badge>
            <Badge variant="magic" strong={false}>
              Magic
            </Badge>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Checkbox</h2>
        <div className="space-y-6">
          {/* Matches Figma "Checkbox Item" Design */}
          <div className="flex items-start gap-4">
            <Checkbox id="checkbox-1" />
            <div className="flex flex-col gap-[2px]">
              <Label htmlFor="checkbox-1" size="lg">
                Label
              </Label>
              <HelperText size="lg">Hint</HelperText>
            </div>
          </div>

          {/* Disabled state */}
          <div className="flex items-start gap-4">
            <Checkbox id="checkbox-2" disabled />
            <div className="flex flex-col gap-[2px]">
              <Label htmlFor="checkbox-2" size="lg" disabled>
                Disabled Label
              </Label>
              <HelperText size="lg" variant="muted">
                Disabled Hint
              </HelperText>
            </div>
          </div>

          {/* Checked state */}
          <div className="flex items-start gap-4">
            <Checkbox id="checkbox-3" defaultChecked />
            <div className="flex flex-col gap-[2px]">
              <Label htmlFor="checkbox-3" size="lg">
                Checked Label
              </Label>
              <HelperText size="lg">Checked Hint</HelperText>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Dropdown Menu</h2>
        <div className="flex items-center justify-start">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Open Dropdown</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <CreditCard className="mr-2 h-4 w-4" />
                  <span>Billing</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <UserPlus className="mr-2 h-4 w-4" />
                    <span>Invite Users</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem>
                        <Mail className="mr-2 h-4 w-4" />
                        <span>Email</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        <span>Message</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        <span>More...</span>
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <Github className="mr-2 h-4 w-4" />
                  <span>GitHub</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <LifeBuoy className="mr-2 h-4 w-4" />
                  <span>Support</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Cloud className="mr-2 h-4 w-4" />
                  <span>API</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Banner</h2>
        <div className="space-y-4">
          <Banner variant="info" title="Info">
            This is an info banner with a title and body content.
          </Banner>
          <Banner variant="success" title="Success">
            This is a success banner with a title and body content.
          </Banner>
          <Banner variant="warning" title="Warning">
            This is a warning banner with a title and body content.
          </Banner>
          <Banner variant="critical" title="Critical">
            This is a critical banner with a title and body content.
          </Banner>
          <Banner variant="info">This is an info banner without a title.</Banner>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Icon Button</h2>

        <div className="space-y-6">
          <h3 className="text-lg font-medium">Round</h3>
          <div className="flex flex-wrap items-start gap-8">
            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-sm font-medium">Primary</span>
              <div className="flex gap-4">
                <IconButton variant="primary" shape="round" icon={<Plus />} aria-label="Add item" />
                <IconButton
                  variant="primary"
                  shape="round"
                  disabled
                  icon={<Plus />}
                  aria-label="Add item"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-sm font-medium">Secondary</span>
              <div className="flex gap-4">
                <IconButton
                  variant="secondary"
                  shape="round"
                  icon={<Plus />}
                  aria-label="Add item"
                />
                <IconButton
                  variant="secondary"
                  shape="round"
                  disabled
                  icon={<Plus />}
                  aria-label="Add item"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-sm font-medium">Tertiary</span>
              <div className="flex gap-4">
                <IconButton
                  variant="tertiary"
                  shape="round"
                  icon={<Plus />}
                  aria-label="Add item"
                />
                <IconButton
                  variant="tertiary"
                  shape="round"
                  disabled
                  icon={<Plus />}
                  aria-label="Add item"
                />
              </div>
            </div>
          </div>

          <h3 className="text-lg font-medium">Square</h3>
          <div className="flex flex-wrap items-start gap-8">
            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-sm font-medium">Primary</span>
              <div className="flex gap-4">
                <IconButton
                  variant="primary"
                  shape="square"
                  icon={<Plus />}
                  aria-label="Add item"
                />
                <IconButton
                  variant="primary"
                  shape="square"
                  disabled
                  icon={<Plus />}
                  aria-label="Add item"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-sm font-medium">Secondary</span>
              <div className="flex gap-4">
                <IconButton
                  variant="secondary"
                  shape="square"
                  icon={<Plus />}
                  aria-label="Add item"
                />
                <IconButton
                  variant="secondary"
                  shape="square"
                  disabled
                  icon={<Plus />}
                  aria-label="Add item"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-sm font-medium">Tertiary</span>
              <div className="flex gap-4">
                <IconButton
                  variant="tertiary"
                  shape="square"
                  icon={<Plus />}
                  aria-label="Add item"
                />
                <IconButton
                  variant="tertiary"
                  shape="square"
                  disabled
                  icon={<Plus />}
                  aria-label="Add item"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Breadcrumb</h2>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/components">Components</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Modal</h2>
        <ModalDemo />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Illustrations</h2>
        <div className="space-y-8">
          <div>
            <h3 className="mb-4 text-lg font-medium">Set 1 (Empty States)</h3>
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Empty Box</span>
                <Illustrations type="Empty Box" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Invoice</span>
                <Illustrations type="Invoice" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Invoice Check</span>
                <Illustrations type="Invoice Check" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Paper</span>
                <Illustrations type="Paper" />
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-medium">Set 2 (Onboarding/Features)</h3>
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Cart</span>
                <Illustrations type="cart" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Invoice Payment</span>
                <Illustrations type="invoice-payment" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Payment</span>
                <Illustrations type="payment" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-muted-foreground text-sm">Establishment</span>
                <Illustrations type="establishment" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
