import { ThemedText } from '@/components/themed-text';

type ErrorMessageProps = {
  children: React.ReactNode;
  align?: 'left' | 'center' | 'right';
};

export function ErrorMessage({
  children,
  align = 'left',
}: ErrorMessageProps) {
  return (
    <ThemedText
      themeColor="error"
      style={{
        fontSize: 14,
        lineHeight: 20,
        textAlign: align,
      }}
    >
      {children}
    </ThemedText>
  );
}