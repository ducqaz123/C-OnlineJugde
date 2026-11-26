import { Toaster as Sonner, ToasterProps } from "sonner@2.0.3";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-right"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: 'bg-white border-gray-200',
          title: 'text-gray-900',
          description: 'text-gray-500',
          success: 'bg-green-50 border-green-200 text-green-900',
          error: 'bg-red-50 border-red-200 text-red-900',
          info: 'bg-blue-50 border-blue-200 text-blue-900',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
