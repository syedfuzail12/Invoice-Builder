import { format } from "date-fns";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CURRENCIES } from "@shared/schema";

interface InvoicePreviewProps {
  invoiceNumber: string;
  paymentTerms: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  logoUrl?: string;
}

export default function InvoicePreview({
  invoiceNumber,
  paymentTerms,
  issueDate,
  dueDate,
  currency,
  logoUrl,
}: InvoicePreviewProps) {
  const getCurrencySymbol = (currencyCode: string) => {
    return CURRENCIES.find((c) => c.value === currencyCode)?.symbol || currencyCode;
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch {
      return dateString;
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="space-y-1 pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {logoUrl && (
              <div className="w-16 h-16 rounded-md overflow-hidden bg-muted/30 flex items-center justify-center">
                <img
                  src={logoUrl}
                  alt="Company logo"
                  className="w-full h-full object-contain p-2"
                  data-testid="img-preview-logo"
                />
              </div>
            )}
            <div>
              <h3 className="text-2xl font-semibold">Invoice Preview</h3>
              <p className="text-sm text-muted-foreground">Live preview of your invoice</p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="bg-card rounded-lg border p-8 space-y-8" data-testid="card-invoice-preview">
          {/* Header Section */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h1 className="text-4xl font-bold tracking-tight">INVOICE</h1>
              <p className="text-sm text-muted-foreground font-mono" data-testid="text-preview-invoice-number">
                {invoiceNumber}
              </p>
            </div>
            {logoUrl && (
              <div className="w-24 h-24 rounded-md bg-muted/20 flex items-center justify-center overflow-hidden">
                <img
                  src={logoUrl}
                  alt="Company logo"
                  className="w-full h-full object-contain p-3"
                />
              </div>
            )}
          </div>

          <Separator />

          {/* Invoice Details Grid */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Issue Date</p>
                <p className="font-medium" data-testid="text-preview-issue-date">
                  {issueDate ? formatDate(issueDate) : "—"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Payment Terms</p>
                <p className="font-medium" data-testid="text-preview-payment-terms">
                  {paymentTerms || "—"}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Due Date</p>
                <p className="font-medium" data-testid="text-preview-due-date">
                  {dueDate ? formatDate(dueDate) : "—"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Currency</p>
                <p className="font-medium" data-testid="text-preview-currency">
                  {getCurrencySymbol(currency)} {currency}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Placeholder for future sections */}
          <div className="min-h-[200px] rounded-lg border border-dashed border-muted-foreground/25 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Additional invoice details will appear here
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
