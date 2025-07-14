import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, Mail, Phone } from "lucide-react";
import Link from "next/link";

export default function RejectedPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-2xl">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
            <CardTitle className="text-2xl">Application Not Approved</CardTitle>
            <CardDescription>
              Unfortunately, your reseller application was not approved at this time
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-lg bg-red-50 p-4">
              <h4 className="font-medium text-red-900 mb-2">Common reasons for rejection:</h4>
              <ul className="text-sm text-red-800 space-y-1">
                <li>• Incomplete company information</li>
                <li>• Insufficient business credentials</li>
                <li>• Company not meeting minimum requirements</li>
                <li>• Duplicate application from same organization</li>
              </ul>
            </div>

            <div className="rounded-lg bg-blue-50 p-4">
              <h4 className="font-medium text-blue-900 mb-2">What you can do:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Contact our partner team for specific feedback</li>
                <li>• Address any issues and reapply in the future</li>
                <li>• Explore other partnership opportunities</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-blue-600" />
                    <div>
                      <h4 className="font-medium">Email Support</h4>
                      <p className="text-sm text-muted-foreground">
                        partners@company.com
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-green-600" />
                    <div>
                      <h4 className="font-medium">Phone Support</h4>
                      <p className="text-sm text-muted-foreground">
                        +44 20 1234 5678
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild variant="outline" className="flex-1">
                <Link href="/auth/login">
                  Sign Out
                </Link>
              </Button>
              <Button asChild className="flex-1">
                <Link href="mailto:partners@company.com">
                  Contact Partner Team
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
