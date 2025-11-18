import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, addDays } from "date-fns";
import { Calendar as CalendarIcon, Upload, FileText, Loader2 } from "lucide-react";
import { insertInvoiceSchema, PAYMENT_TERMS, CURRENCIES } from "@shared/schema";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import defaultLogo from "@assets/generated_images/Default_company_logo_icon_ba2547ad.png";
import InvoicePreview from "@/components/invoice-preview";

const formSchema = insertInvoiceSchema.extend({
  issueDate: z.string(),
  dueDate: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

export default function InvoiceCreate() {
  const { toast } = useToast();
  const [logoPreview, setLogoPreview] = useState<string>(defaultLogo);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  // Fetch next invoice number
  const { data: nextNumberData } = useQuery<{ invoiceNumber: string }>({
    queryKey: ["/api/invoices/next-number"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      invoiceNumber: "INV-001",
      paymentTerms: "NET 30",
      issueDate: format(new Date(), "yyyy-MM-dd"),
      dueDate: format(addDays(new Date(), 30), "yyyy-MM-dd"),
      currency: "INR",
      logoUrl: "",
    },
  });

  // Update invoice number when data is fetched
  useEffect(() => {
    if (nextNumberData?.invoiceNumber) {
      form.setValue("invoiceNumber", nextNumberData.invoiceNumber);
    }
  }, [nextNumberData, form]);

  // Watch payment terms and issue date to auto-calculate due date
  const paymentTerms = form.watch("paymentTerms");
  const issueDate = form.watch("issueDate");

  useEffect(() => {
    if (issueDate && paymentTerms) {
      const issueDateObj = new Date(issueDate);
      let daysToAdd = 0;

      switch (paymentTerms) {
        case "NET 7":
          daysToAdd = 7;
          break;
        case "NET 15":
          daysToAdd = 15;
          break;
        case "NET 30":
          daysToAdd = 30;
          break;
        case "NET 45":
          daysToAdd = 45;
          break;
        case "NET 60":
          daysToAdd = 60;
          break;
        case "Due on receipt":
          daysToAdd = 0;
          break;
      }

      const newDueDate = format(addDays(issueDateObj, daysToAdd), "yyyy-MM-dd");
      form.setValue("dueDate", newDueDate);
    }
  }, [paymentTerms, issueDate, form]);

  // Create invoice mutation
  const createInvoiceMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      return await apiRequest("POST", "/api/invoices", data);
    },
    onSuccess: () => {
      toast({
        title: "Invoice created successfully",
        description: "Your invoice has been saved and is ready for PDF generation.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create invoice",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploadingLogo(true);
    
    // Show preview immediately
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload to server
    try {
      const formData = new FormData();
      formData.append("logo", file);

      const response = await fetch("/api/upload/logo", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Failed to upload logo" }));
        throw new Error(errorData.error || "Failed to upload logo");
      }

      const data = await response.json();
      // Update form state with the uploaded logo URL
      form.setValue("logoUrl", data.logoUrl, { shouldDirty: true, shouldTouch: true });
      setLogoFile(file);
      
      toast({
        title: "Logo uploaded successfully",
        description: "Your company logo has been updated.",
      });
    } catch (error) {
      // Reset to default on error
      setLogoPreview(defaultLogo);
      form.setValue("logoUrl", "", { shouldDirty: true, shouldTouch: true });
      setLogoFile(null);
      
      toast({
        title: "Failed to upload logo",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    await createInvoiceMutation.mutateAsync(data);
  };

  const handleSaveDraft = async () => {
    const values = form.getValues();
    await createInvoiceMutation.mutateAsync(values);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold">InvoiceFlow</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleSaveDraft}
              disabled={createInvoiceMutation.isPending}
              data-testid="button-save-draft"
            >
              {createInvoiceMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Draft"
              )}
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              onClick={form.handleSubmit(onSubmit)}
              disabled={createInvoiceMutation.isPending}
              data-testid="button-generate-pdf"
            >
              Generate PDF
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Column */}
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-semibold mb-2">Create Invoice</h2>
              <p className="text-muted-foreground">
                Fill in the details below to generate your professional invoice
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Company Logo Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Company Logo</CardTitle>
                    <CardDescription>
                      Upload your company logo or use the default
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-6">
                      <div className="relative group">
                        <div className="w-32 h-32 rounded-lg border-2 border-dashed border-border bg-muted/30 flex items-center justify-center overflow-hidden hover-elevate">
                          {isUploadingLogo ? (
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                          ) : (
                            <img
                              src={logoPreview}
                              alt="Company logo"
                              className="w-full h-full object-contain p-3"
                              data-testid="img-logo-preview"
                            />
                          )}
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          id="logo-upload"
                          disabled={isUploadingLogo}
                          data-testid="input-logo-upload"
                        />
                      </div>
                      <div className="flex-1 space-y-3">
                        <Label htmlFor="logo-upload" className="cursor-pointer">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="pointer-events-none"
                            disabled={isUploadingLogo}
                            data-testid="button-upload-logo"
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            {isUploadingLogo ? "Uploading..." : "Change Logo"}
                          </Button>
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Recommended: Square image, 500×500px minimum
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Invoice Details Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Invoice Details</CardTitle>
                    <CardDescription>
                      Basic information about this invoice
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Invoice Number */}
                    <FormField
                      control={form.control}
                      name="invoiceNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Invoice Number</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="INV-001"
                              className="font-mono"
                              data-testid="input-invoice-number"
                            />
                          </FormControl>
                          <FormDescription>
                            A unique identifier for this invoice
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Payment Terms */}
                    <FormField
                      control={form.control}
                      name="paymentTerms"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Terms</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-payment-terms">
                                <SelectValue placeholder="Select payment terms" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {PAYMENT_TERMS.map((term) => (
                                <SelectItem
                                  key={term}
                                  value={term}
                                  data-testid={`option-payment-${term.toLowerCase().replace(/\s+/g, '-')}`}
                                >
                                  {term}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            When payment is expected
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Issue Date */}
                    <FormField
                      control={form.control}
                      name="issueDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Issue Date</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="date"
                              className="block"
                              data-testid="input-issue-date"
                            />
                          </FormControl>
                          <FormDescription>
                            When this invoice was created
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Due Date */}
                    <FormField
                      control={form.control}
                      name="dueDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Due Date</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="date"
                              className="block"
                              data-testid="input-due-date"
                            />
                          </FormControl>
                          <FormDescription>
                            Automatically calculated based on payment terms
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Currency */}
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-currency">
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CURRENCIES.map((currency) => (
                                <SelectItem
                                  key={currency.value}
                                  value={currency.value}
                                  data-testid={`option-currency-${currency.value.toLowerCase()}`}
                                >
                                  {currency.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Currency for all amounts in this invoice
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </form>
            </Form>
          </div>

          {/* Preview Column */}
          <div className="lg:sticky lg:top-24 h-fit">
            <InvoicePreview
              invoiceNumber={form.watch("invoiceNumber") || ""}
              paymentTerms={form.watch("paymentTerms") || ""}
              issueDate={form.watch("issueDate") || ""}
              dueDate={form.watch("dueDate") || ""}
              currency={form.watch("currency") || "INR"}
              logoUrl={logoPreview}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
