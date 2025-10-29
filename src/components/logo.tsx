import CustomLogo from './custom-logo';

interface LogoProps {
  isIcon?: boolean;
}

export default function Logo({ isIcon = false }: LogoProps) {
  if (isIcon) {
    return (
      <div className="flex items-center gap-2 text-primary">
        <CustomLogo />
        <span className="sr-only">Autopista Digital</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-foreground">
      <div className="text-primary">
        <CustomLogo />
      </div>
      <span className="text-xl font-bold font-headline tracking-tight">
        Autopista Digital
      </span>
    </div>
  );
}
