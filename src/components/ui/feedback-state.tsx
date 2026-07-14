'use client';

import * as React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

// Image paths
const IMAGES = {
  empty: '/images/feedback/group.svg',
  error: {
    mobile: [
      { src: '/images/feedback/group-1.svg', style: 'inset-[18%_11.37%_28%_-0.25%]' },
      { src: '/images/feedback/group-2.svg', style: 'inset-[20.23%_8.72%_25.89%_2.4%]' },
      { src: '/images/feedback/group-3.svg', style: 'inset-[22.41%_6.08%_23.76%_5.04%]' },
      { src: '/images/feedback/group-4.svg', style: 'inset-[24.49%_3.43%_21.65%_7.69%]' },
      { src: '/images/feedback/group-5.svg', style: 'inset-[27.67%_0.25%_18.47%_10.87%]' },
      { src: '/images/feedback/group-6.svg', style: 'inset-[39.88%_28.47%_30.64%_39.1%]' },
    ],
    desktop: [
      { src: '/images/feedback/group-7.svg', style: 'inset-[18%_11.37%_28%_-0.25%]' },
      { src: '/images/feedback/group-8.svg', style: 'inset-[20.23%_8.72%_25.89%_2.4%]' },
      { src: '/images/feedback/group-9.svg', style: 'inset-[22.41%_6.08%_23.76%_5.04%]' },
      { src: '/images/feedback/group-10.svg', style: 'inset-[24.49%_3.43%_21.65%_7.69%]' },
      { src: '/images/feedback/group-11.svg', style: 'inset-[27.67%_0.25%_18.47%_10.87%]' },
      { src: '/images/feedback/group-12.svg', style: 'inset-[39.88%_28.47%_30.64%_39.1%]' },
    ],
  },
  notFound: {
    mobile: '/images/feedback/group-13.svg',
    desktop: '/images/feedback/img-1.svg',
  },
  vector: '/images/feedback/vector.svg', // Background vector for empty/illustrations
  arrowBack: '/images/feedback/img.svg',
  arrowVector: '/images/feedback/vector-1.svg',
};

interface FeedbackStateProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: 'error' | 'empty' | '404';
  platform?: 'desktop' | 'mobile';
  showPrimaryButton?: boolean;
  showSecondaryButton?: boolean;
  showButtonGroup?: boolean;
  instructions?: boolean;
  title?: string;
  description?: string;
  primaryButtonLabel?: string;
  secondaryButtonLabel?: string;
  onPrimaryClick?: () => void;
  onSecondaryClick?: () => void;
}

export function FeedbackState({
  className,
  type = 'error',
  platform = 'desktop',
  showPrimaryButton = false,
  showSecondaryButton = true,
  showButtonGroup = true,
  instructions = true,
  title,
  description,
  primaryButtonLabel = 'Tentar novamente',
  secondaryButtonLabel = 'Tentar novamente',
  onPrimaryClick,
  onSecondaryClick,
  ...props
}: FeedbackStateProps) {
  const defaultContent = {
    error: {
      title: 'Oops! Algo não saiu como esperado',
      description: 'Tente novamente ou se o problema persistir, fale com nosso suporte.',
    },
    empty: {
      title: platform === 'mobile' ? 'Nenhum pedido ainda' : 'Nenhum item aqui por enquanto',
      description:
        platform === 'mobile'
          ? 'Basta escolher os produtos que precisa e adicionar ao carrinho. Experimente!'
          : 'Volte mais tarde para conferir as novidades!',
    },
    '404': {
      title: 'Parece que essa página não existe!',
      description: 'Volte para o ínicio e continue explorando',
    },
  };

  const finalTitle = title || defaultContent[type].title;
  const finalDescription = description || defaultContent[type].description;

  if (type === '404') {
    return (
      <div
        className={cn(
          'flex w-full flex-col items-center gap-6',
          platform === 'desktop' && 'md:flex-row',
          className
        )}
        {...props}
      >
        <div className="relative h-[160px] w-[145px] shrink-0">
          <Image
            src={platform === 'mobile' ? IMAGES.notFound.mobile : IMAGES.notFound.desktop}
            alt="404 Illustration"
            fill
            className="object-contain"
            unoptimized
          />
        </div>
        <div
          className={cn(
            'flex w-full flex-col gap-6',
            platform === 'desktop' ? 'relative shrink-0 items-start' : 'items-center'
          )}
        >
          <div
            className={cn(
              'flex shrink-0 flex-col',
              platform === 'desktop' ? 'items-start' : 'items-center text-center'
            )}
          >
            <p className="text-muted-foreground text-lg leading-8 font-medium">404</p>
            <p className="text-foreground text-xl leading-8 font-semibold sm:text-2xl">
              {finalTitle}
            </p>
            <p className="text-muted-foreground text-lg leading-8 font-medium whitespace-pre-wrap">
              {finalDescription}
            </p>
          </div>
          <Button
            variant="default"
            className={cn('bg-btn-primary-bg', platform === 'mobile' && 'w-full')}
            onClick={onPrimaryClick}
          >
            <div className="relative mr-2 size-4">
              <Image
                src={IMAGES.arrowBack}
                alt="Back"
                fill
                className="object-contain"
                unoptimized
              />
            </div>
            Voltar para tela inicial
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col items-center justify-center gap-4', className)} {...props}>
      {/* Illustration */}
      {type === 'empty' && (
        <div
          className={cn(
            'relative shrink-0',
            platform === 'mobile' ? 'h-[132px] w-[157px]' : 'h-[169px] w-[200px]'
          )}
        >
          <div className="absolute inset-[10.56%_5.1%_5.67%_3.82%]">
            <Image src={IMAGES.vector} alt="" fill className="object-contain" unoptimized />
          </div>
          <div className="absolute inset-[24.03%_13.89%_13.65%_14.48%]">
            <Image src={IMAGES.empty} alt="" fill className="object-contain" unoptimized />
          </div>
        </div>
      )}

      {type === 'error' && (
        <div
          className={cn(
            'relative shrink-0',
            platform === 'mobile' ? 'size-[120px]' : 'size-[160px]'
          )}
        >
          <div className="absolute inset-[18%_0.25%_18.47%_-0.25%] contents">
            {(platform === 'mobile' ? IMAGES.error.mobile : IMAGES.error.desktop).map((img, i) => (
              <div key={i} className={cn('absolute', img.style)}>
                <Image src={img.src} alt="" fill className="object-contain" unoptimized />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <div className={cn('flex w-full max-w-md flex-col items-center gap-2 text-center')}>
        <h3 className="text-foreground text-xl leading-none font-semibold whitespace-pre-wrap sm:text-2xl">
          {finalTitle}
        </h3>
        {instructions && (
          <p className="text-muted-foreground text-base leading-tight font-medium whitespace-pre-wrap">
            {finalDescription}
          </p>
        )}

        {showButtonGroup && (
          <div className="mt-2 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
            {showPrimaryButton && (
              <Button
                variant="default"
                className="w-full min-w-[110px] sm:w-auto"
                onClick={onPrimaryClick}
              >
                {primaryButtonLabel}
              </Button>
            )}
            {showSecondaryButton && (
              <Button
                variant="outline"
                className="w-full min-w-[110px] sm:w-auto"
                onClick={onSecondaryClick}
              >
                {secondaryButtonLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
