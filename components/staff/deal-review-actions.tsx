"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  CheckCircle, 
  XCircle, 
  Eye, 
  Loader2
} from "lucide-react";
import { toast } from "sonner";

interface DealReviewActionsProps {
  dealId: string;
  currentStatus: string;
  isAssigned: boolean;
  showFullForm?: boolean;
}

export function DealReviewActions({ 
  dealId, 
  currentStatus, 
  isAssigned, 
  showFullForm = false 
}: DealReviewActionsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [comment, setComment] = useState('');
  const [action, setAction] = useState<'assign' | 'approve' | 'reject' | null>(null);

  const handleAction = async (actionType: 'assign' | 'approve' | 'reject') => {
    setIsLoading(true);
    setAction(actionType);

    try {
      const response = await fetch(`/api/deals/${dealId}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: actionType,
          comment: comment.trim() || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update deal status');
      }

      const result = await response.json();
      
      if (result.success) {
        toast.success(
          actionType === 'assign' 
            ? 'Deal assigned to you for review'
            : actionType === 'approve'
            ? 'Deal approved successfully'
            : 'Deal rejected'
        );
        
        // Reset form
        setComment('');
        
        // Refresh the page to show updated status
        router.refresh();
      } else {
        throw new Error(result.error || 'Failed to update deal');
      }
    } catch (error) {
      console.error('Error updating deal:', error);
      toast.error(
        error instanceof Error 
          ? error.message 
          : 'Failed to update deal status'
      );
    } finally {
      setIsLoading(false);
      setAction(null);
    }
  };

  const canAssign = currentStatus === 'submitted' && !isAssigned;
  const canApprove = ['submitted', 'under_review'].includes(currentStatus) && (isAssigned || canAssign);
  const canReject = ['submitted', 'under_review'].includes(currentStatus) && (isAssigned || canAssign);

  if (showFullForm) {
    return (
      <div className="space-y-4">
        {/* Comment Section */}
        <div className="space-y-2">
          <Label htmlFor="review-comment">Review Comments</Label>
          <Textarea
            id="review-comment"
            placeholder="Add your review comments here..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
          />
          <p className="text-xs text-gray-500">
            Comments will be visible to the reseller and other staff members
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          {canAssign && (
            <Button
              onClick={() => handleAction('assign')}
              disabled={isLoading}
              variant="outline"
              className="flex items-center gap-2"
            >
              {isLoading && action === 'assign' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              Assign to Me
            </Button>
          )}

          {canApprove && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  disabled={isLoading}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="h-4 w-4" />
                  Approve Deal
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Approve Deal Registration</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to approve this deal registration? This action will:
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Mark the deal as approved</li>
                      <li>Notify the reseller of approval</li>
                      <li>Allow the reseller to proceed with the deal</li>
                    </ul>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleAction('approve')}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isLoading && action === 'approve' ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    )}
                    Approve Deal
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          {canReject && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  disabled={isLoading}
                  variant="destructive"
                  className="flex items-center gap-2"
                >
                  <XCircle className="h-4 w-4" />
                  Reject Deal
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reject Deal Registration</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to reject this deal registration? This action will:
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Mark the deal as rejected</li>
                      <li>Notify the reseller of rejection</li>
                      <li>Prevent the reseller from proceeding with this deal</li>
                    </ul>
                    Please ensure you have provided clear feedback in the comments section.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleAction('reject')}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {isLoading && action === 'reject' ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <XCircle className="h-4 w-4 mr-2" />
                    )}
                    Reject Deal
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    );
  }

  // Compact version for header
  return (
    <div className="flex gap-2">
      {canAssign && (
        <Button
          onClick={() => handleAction('assign')}
          disabled={isLoading}
          size="sm"
          variant="outline"
          className="flex items-center gap-2"
        >
          {isLoading && action === 'assign' ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Eye className="h-3 w-3" />
          )}
          Assign to Me
        </Button>
      )}

      {canApprove && (
        <Button
          onClick={() => handleAction('approve')}
          disabled={isLoading}
          size="sm"
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
        >
          {isLoading && action === 'approve' ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <CheckCircle className="h-3 w-3" />
          )}
          Approve
        </Button>
      )}

      {canReject && (
        <Button
          onClick={() => handleAction('reject')}
          disabled={isLoading}
          size="sm"
          variant="destructive"
          className="flex items-center gap-2"
        >
          {isLoading && action === 'reject' ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <XCircle className="h-3 w-3" />
          )}
          Reject
        </Button>
      )}
    </div>
  );
}
