import { useEffect, useState } from "react";
import { useSearch, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AppLayout } from "@/components/layout/AppLayout";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  useCreateReport,
  useSearchHospitals,
  useGetHospital,
  getGetHospitalQueryKey,
  JobCategory,
  ReportReason,
} from "@/hooks/api-client";
import { CheckCircle2, Loader2, Building2, ShieldCheck } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";
import { ApiError } from "@/api/client";
import { getBrowserFingerprintHash } from "@/lib/browser-fingerprint";
import { trackEvent } from "@/lib/analytics";
import { useSeo } from "@/hooks/use-seo";

const formSchema = z.object({
  hospitalId: z.number({ required_error: "Please select a facility." }),
  jobCategory: z.enum(
    [
      JobCategory.Clinical_Officer,
      JobCategory.Doctor,
      JobCategory.Nurse,
      JobCategory.Pharmacist,
      JobCategory.Lab_Technologist,
      JobCategory.Radiographer,
      JobCategory.Dentist,
      JobCategory.Nutritionist,
      JobCategory.Administrator,
      JobCategory.Other,
    ],
    { required_error: "Please select a job category." },
  ),
  employmentYear: z.coerce.number()
    .min(1950, "Year must be 1950 or later.")
    .max(new Date().getFullYear(), "Year cannot be in the future."),
  reason: z.enum(
    [
      ReportReason.Delayed_salary,
      ReportReason.Salary_not_paid,
      ReportReason.Underpayment,
      ReportReason.No_written_contract,
      ReportReason.Poor_management,
      ReportReason.Bullying,
      ReportReason.Long_working_hours,
      ReportReason.Unsafe_working_conditions,
      ReportReason.Unpaid_locum,
      ReportReason.Inadequate_staffing,
      ReportReason.Other,
    ],
    { required_error: "Please select a reason." },
  ),
  email: z.string().email("Invalid email address.").optional().or(z.literal("")),
});

export default function Report() {
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const initialHospitalId = params.get("hospitalId") ? Number(params.get("hospitalId")) : undefined;

  const [isSuccess, setIsSuccess] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [fingerprintHash, setFingerprintHash] = useState<string | undefined>();
  const createReport = useCreateReport();

  useSeo({
    title: "Report a healthcare facility | WardCheck",
    description:
      "Submit an anonymous, moderated workplace report about your experience at a Kenyan healthcare facility. Your identity is protected.",
    path: "/report",
  });

  useEffect(() => {
    let cancelled = false;

    void getBrowserFingerprintHash()
      .then(({ fingerprintHash: hash }) => {
        if (!cancelled) setFingerprintHash(hash);
      })
      .catch(() => {
        if (!cancelled) setFingerprintHash(undefined);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hospitalId: initialHospitalId,
      employmentYear: new Date().getFullYear(),
      email: "",
    },
  });

  const selectedHospitalId = form.watch("hospitalId");
  const { data: selectedHospital } = useGetHospital(selectedHospitalId, {
    query: { enabled: !!selectedHospitalId, queryKey: getGetHospitalQueryKey(selectedHospitalId) },
  });

  const [hospitalQuery, setHospitalQuery] = useState("");
  const debouncedHospitalQuery = useDebounce(hospitalQuery, 300);
  const [isSearchingHospitals, setIsSearchingHospitals] = useState(false);

  const { data: searchResults } = useSearchHospitals(
    { q: debouncedHospitalQuery, limit: 5 },
    {
      query: {
        enabled: debouncedHospitalQuery.length > 1,
        queryKey: ["search-hospitals-report", debouncedHospitalQuery],
      },
    },
  );

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setSubmissionError(null);

    try {
      const resolvedFingerprintHash =
        fingerprintHash ??
        (await getBrowserFingerprintHash()
          .then(({ fingerprintHash: hash }) => {
            setFingerprintHash(hash);
            return hash;
          })
          .catch(() => undefined));

      await createReport.mutateAsync({
        data: {
          hospitalId: values.hospitalId,
          jobCategory: values.jobCategory,
          employmentYear: values.employmentYear,
          reason: values.reason,
          email: values.email || undefined,
        },
        fingerprintHash: resolvedFingerprintHash,
      });

      trackEvent("report_submitted", {
        facility_name: selectedHospital?.facilityName,
        county: selectedHospital?.county,
        job_category: values.jobCategory,
        report_reason: values.reason,
      });

      setIsSuccess(true);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 409) {
          setSubmissionError("You have already submitted a workplace report for this facility.");
          return;
        }
        if (error.status === 429) {
          setSubmissionError("You have reached the report submission limit. Please try again later.");
          return;
        }
      }

      setSubmissionError("We could not submit your report right now. Please try again.");
    }
  };

  return (
    <AppLayout>
      <div className="flex-1">
        <section className="border-b border-rule bg-sage/40">
          <div className="editorial-container py-8 lg:py-12">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Facilities", href: "/facilities" },
                { name: "Report a facility" },
              ]}
            />
            <p className="text-sm font-semibold text-signal">Workplace reporting</p>
            <h1 className="display-lg mt-3 max-w-3xl text-ink">
              Add what you know about a workplace.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-7 text-slate-soft">
              Reports are anonymous, moderated and aggregated. Your name, email and
              individual account are never published.
            </p>
          </div>
        </section>

        <div className="editorial-container py-8 lg:py-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-8">
              {isSuccess ? (
                <div className="border-y border-forest py-12 text-center">
                  <CheckCircle2 aria-hidden="true" className="mx-auto mb-5 h-14 w-14 text-forest" />
                  <h2 className="font-serif text-3xl font-medium text-ink">Report received.</h2>
                  <p className="mx-auto mt-3 max-w-lg text-base leading-7 text-slate-soft">
                    Your report will be reviewed before it contributes to public
                    statistics. Thank you for adding to the public record.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link href="/" className="btn-forest">
                      Return to the homepage
                    </Link>
                    <Link href="/search" className="btn-outline-ink">
                      Search facilities
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="border border-rule bg-paper px-5 py-6 sm:px-7 sm:py-8">
                  <h2 className="font-serif text-2xl font-medium text-ink">Workplace report</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-soft">
                    Select the facility, your role, the employment year and the main issue.
                    Your personal information is not published.
                  </p>

                  {submissionError && (
                    <div role="alert" className="mt-5 border border-signal/30 bg-signal/5 px-4 py-3 text-sm text-signal">
                      {submissionError}
                    </div>
                  )}

                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-6">
                      <FormField
                        control={form.control}
                        name="hospitalId"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel className="text-sm font-semibold text-ink">
                              Health facility
                            </FormLabel>
                            {selectedHospital ? (
                              <div className="flex items-center justify-between gap-3 border border-rule bg-sage/40 p-3">
                                <div className="flex items-center gap-3">
                                  <Building2 aria-hidden="true" className="h-5 w-5 text-ward-blue" />
                                  <div>
                                    <div className="font-semibold text-ink">
                                      {selectedHospital.facilityName}
                                    </div>
                                    <div className="text-xs text-slate-soft">
                                      {selectedHospital.county} County
                                    </div>
                                  </div>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="rounded-none"
                                  onClick={() => {
                                    field.onChange(undefined);
                                    setHospitalQuery("");
                                  }}
                                >
                                  Change
                                </Button>
                              </div>
                            ) : (
                              <div className="relative">
                                <label htmlFor="report-facility-search" className="sr-only">
                                  Search for a facility
                                </label>
                                <Input
                                  id="report-facility-search"
                                  placeholder="Search for a facility"
                                  value={hospitalQuery}
                                  onChange={(e) => {
                                    setHospitalQuery(e.target.value);
                                    setIsSearchingHospitals(true);
                                  }}
                                  onFocus={() => setIsSearchingHospitals(true)}
                                  className="field-editorial"
                                />
                                {isSearchingHospitals && debouncedHospitalQuery.length > 1 && (
                                  <div className="absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden border border-rule bg-paper shadow-md">
                                    {searchResults && searchResults.length > 0 ? (
                                      <ul className="max-h-60 overflow-auto py-1">
                                        {searchResults.map((h) => (
                                          <li key={h.id}>
                                            <button
                                              type="button"
                                              className="flex w-full flex-col gap-0.5 px-4 py-2 text-left transition-colors hover:bg-sage/70"
                                              onClick={() => {
                                                field.onChange(h.id);
                                                setIsSearchingHospitals(false);
                                              }}
                                            >
                                              <span className="font-semibold text-ink">{h.facilityName}</span>
                                              <span className="text-xs text-slate-soft">
                                                {h.county} County, {h.level}
                                              </span>
                                            </button>
                                          </li>
                                        ))}
                                      </ul>
                                    ) : (
                                      <div className="p-4 text-center text-sm text-slate-soft">
                                        No facilities found.
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="jobCategory"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold text-ink">
                                Job category
                              </FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-11 rounded-none border-ink/25 bg-paper shadow-none">
                                    <SelectValue placeholder="Select a category" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="rounded-none border-rule">
                                  {Object.values(JobCategory).map((cat) => (
                                    <SelectItem key={cat} value={cat}>
                                      {cat}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="employmentYear"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold text-ink">
                                Year of employment
                              </FormLabel>
                              <FormControl>
                                <Input type="number" {...field} className="field-editorial" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="reason"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-ink">
                              Main issue
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-11 rounded-none border-ink/25 bg-paper shadow-none">
                                  <SelectValue placeholder="Select an issue" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="rounded-none border-rule">
                                {Object.values(ReportReason).map((reason) => (
                                  <SelectItem key={reason} value={reason}>
                                    {reason}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-ink">
                              Email address{" "}
                              <span className="font-normal text-slate-soft">(optional)</span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                placeholder="For internal verification only"
                                {...field}
                                className="field-editorial"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="h-12 w-full rounded-none border-signal bg-signal text-base font-semibold text-white hover:bg-[#8f2a23]"
                        disabled={createReport.isPending}
                      >
                        {createReport.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Submitting
                          </>
                        ) : (
                          "Submit report"
                        )}
                      </Button>
                    </form>
                  </Form>
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-8">
              <div className="border-t border-forest pt-4">
                <h2 className="font-serif text-2xl text-ink">Privacy first</h2>
                <ul className="mt-3 space-y-3 text-sm leading-6 text-slate-soft">
                  <li className="flex gap-2">
                    <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    Your name, email and free-text evidence are never published.
                  </li>
                  <li className="flex gap-2">
                    <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    Only aggregated report counts and common concern categories appear
                    publicly.
                  </li>
                  <li className="flex gap-2">
                    <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    Reports are moderated before contributing to statistics.
                  </li>
                </ul>
                <Link href="/about" className="mt-4 inline-block text-sm font-semibold text-forest hover:underline">
                  Read the reporting policy
                </Link>
              </div>

              <div className="mt-8 border-t border-rule pt-4">
                <h2 className="font-serif text-xl text-ink">Looking for a record?</h2>
                <p className="mt-2 text-sm leading-6 text-slate-soft">
                  You can search the register or review facilities with reports before
                  submitting.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <Link href="/search" className="text-sm font-semibold text-forest hover:underline">
                    Search facilities
                  </Link>
                  <Link href="/reported-facilities" className="text-sm font-semibold text-forest hover:underline">
                    Facilities with reports
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
