import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface LogoProps {
  type?: 'Symbol' | 'Logotype';
  inverse?: boolean;
  className?: string;
}

export function Logo({ type = 'Symbol', inverse = false, className }: LogoProps) {
  let src = '';
  let alt = 'Logo';
  let width = 36;
  let height = 36;

  if (type === 'Symbol') {
    src = inverse ? '/images/logos/symbol-inverse.svg' : '/images/logos/symbol-default.svg';
    alt = 'Logo Symbol';
    width = 36;
    height = 36;
  } else {
    src = inverse ? '/images/logos/logotype-inverse.svg' : '/images/logos/logotype-default.svg';
    alt = 'Logo Logotype';
    width = 118;
    height = 36;
  }

  return (
    <div className={cn('relative', className)} style={{ width, height }}>
      <Image src={src} alt={alt} fill className="object-contain" priority />
    </div>
  );
}
