import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Sparkles,
  Zap,
  Crown,
  Loader2,
  AlertCircle,
  FileText,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/Header';
import { getAllPlans, getMySubscription, updateSubscription, Plan, UserSubscription } from '@/api/subscriptionApi';
import { createPaymentOrder, getOrderStatus } from '@/api/paymentApi';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';

const Plans = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    // Check for payment callback
    const orderId = searchParams.get('order_id');
    if (orderId) {
      handlePaymentCallback(orderId);
    } else {
      fetchData();
    }
  }, [isAuthenticated, navigate, searchParams]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [plansResponse, subscriptionResponse] = await Promise.all([
        getAllPlans(),
        getMySubscription(),
      ]);
      setPlans(plansResponse.plans);
      setSubscription(subscriptionResponse.subscription);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to load plans',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgrade = async (planId: string, planName: string) => {
    try {
      setIsUpdating(planId);

      // Check if plan is free
      const selectedPlan = plans.find((p) => p.id === planId);
      if (selectedPlan && selectedPlan.price === 0) {
        // Free plan - update directly without payment
        await updateSubscription(planId);
        toast({
          title: 'Success',
          description: `Successfully upgraded to ${planName} plan!`,
        });
        const subscriptionResponse = await getMySubscription();
        setSubscription(subscriptionResponse.subscription);
        setIsUpdating(null);
        return;
      }

      // Create payment order
      const orderResponse = await createPaymentOrder(planId);
      
      if (!orderResponse.success || !orderResponse.data) {
        throw new Error(orderResponse.error || 'Failed to create payment order');
      }

      const { paymentSessionId } = orderResponse.data;

      // Initialize Cashfree checkout
      const cashfree = (window as any).Cashfree({
        mode: import.meta.env.VITE_CASHFREE_ENV || 'sandbox', // 'sandbox' or 'production'
      });

      // Open Cashfree checkout
      cashfree.checkout({
        paymentSessionId: paymentSessionId,
        redirectTarget: '_self', // Open in same window
      });
    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to initiate payment',
        variant: 'destructive',
      });
      setIsUpdating(null);
    }
  };

  const handlePaymentCallback = async (orderId: string) => {
    try {
      setIsLoading(true);
      
      // Wait a bit for webhook to process
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      // Check order status
      const orderStatus = await getOrderStatus(orderId);
      
      if (orderStatus.success && orderStatus.data) {
        if (orderStatus.data.status === 'paid') {
          toast({
            title: 'Payment Successful!',
            description: 'Your subscription has been upgraded successfully.',
          });
          // Refresh subscription data
          const subscriptionResponse = await getMySubscription();
          setSubscription(subscriptionResponse.subscription);
          // Remove order_id from URL
          navigate('/plans', { replace: true });
        } else if (orderStatus.data.status === 'failed') {
          toast({
            title: 'Payment Failed',
            description: orderStatus.data.transactionDetails?.failureReason || 'Payment could not be processed.',
            variant: 'destructive',
          });
          navigate('/plans', { replace: true });
        } else {
          // Still pending, refresh data anyway
          fetchData();
          navigate('/plans', { replace: true });
        }
      } else {
        fetchData();
        navigate('/plans', { replace: true });
      }
    } catch (error) {
      console.error('Error handling payment callback:', error);
      toast({
        title: 'Error',
        description: 'Failed to verify payment status. Please check your subscription.',
        variant: 'destructive',
      });
      fetchData();
      navigate('/plans', { replace: true });
    } finally {
      setIsLoading(false);
    }
  };

  const getPlanIcon = (type: string) => {
    switch (type) {
      case 'free':
        return <FileText className="w-6 h-6" />;
      case 'pro':
        return <Zap className="w-6 h-6" />;
      case 'premium':
        return <Crown className="w-6 h-6" />;
      default:
        return <Sparkles className="w-6 h-6" />;
    }
  };

  const getPlanColor = (type: string) => {
    switch (type) {
      case 'free':
        return 'bg-gray-500';
      case 'pro':
        return 'bg-blue-500';
      case 'premium':
        return 'bg-gradient-to-r from-yellow-400 to-orange-500';
      default:
        return 'bg-primary';
    }
  };

  const formatPrice = (price: number, currency: string) => {
    if (price === 0) return 'Free';
    return `₹${price}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const currentPlanType = subscription?.plan.type || 'free';

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-12">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Select the perfect plan for your resume optimization needs
          </p>
        </motion.div>

        {/* Current Subscription Status */}
        {subscription && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <Card className="border-2 border-primary">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      Current Plan: {subscription.plan.name}
                      <Badge className={getPlanColor(subscription.plan.type)}>
                        {subscription.plan.type.toUpperCase()}
                      </Badge>
                    </CardTitle>
                    <CardDescription className="mt-2">
                      Usage: {subscription.usage.resumes} / {subscription.plan.maxResumes} resumes •{' '}
                      {subscription.usage.atsChecks} / {subscription.plan.maxATSChecks} ATS checks
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{formatPrice(subscription.plan.price, subscription.plan.currency)}</div>
                    <div className="text-sm text-muted-foreground">per month</div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Resumes Left</span>
                    </div>
                    <div className="text-2xl font-bold text-primary">
                      {subscription.left.resumes}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">ATS Checks Left</span>
                    </div>
                    <div className="text-2xl font-bold text-primary">
                      {subscription.left.atsChecks}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Plans Grid */}
        <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
          {plans.map((plan, index) => {
            const isCurrentPlan = currentPlanType === plan.type;
            const isPopular = plan.type === 'pro';

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="relative"
              >
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                    <Badge className="bg-primary text-primary-foreground px-4 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}
                <Card
                  className={`h-full flex flex-col ${
                    isCurrentPlan
                      ? 'border-2 border-primary shadow-lg'
                      : isPopular
                      ? 'border-2 border-primary shadow-md'
                      : ''
                  }`}
                >
                  <CardHeader className="text-center pb-4">
                    <div
                      className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-white ${getPlanColor(
                        plan.type
                      )}`}
                    >
                      {getPlanIcon(plan.type)}
                    </div>
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <div className="mt-4">
                      <span className="text-4xl font-bold">{formatPrice(plan.price, plan.currency)}</span>
                      {plan.price > 0 && (
                        <span className="text-muted-foreground text-sm ml-2">/month</span>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <div className="space-y-4 mb-6">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        <span className="text-sm">
                          <strong>{plan.maxResumes}</strong> Resumes
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        <span className="text-sm">
                          <strong>{plan.maxATSChecks}</strong> ATS Checks
                        </span>
                      </div>
                      {plan.features.aiRewriteSuggestions && (
                        <div className="flex items-center gap-2">
                          <Check className="w-5 h-5 text-green-500" />
                          <span className="text-sm">AI Rewrite Suggestions</span>
                        </div>
                      )}
                      {plan.features.priorityProcessing && (
                        <div className="flex items-center gap-2">
                          <Check className="w-5 h-5 text-green-500" />
                          <span className="text-sm">Priority Processing</span>
                        </div>
                      )}
                      {plan.features.resumeVersions && (
                        <div className="flex items-center gap-2">
                          <Check className="w-5 h-5 text-green-500" />
                          <span className="text-sm">Resume Versions</span>
                        </div>
                      )}
                    </div>
                    <Button
                      className="w-full mt-auto"
                      variant={isCurrentPlan ? 'outline' : isPopular ? 'default' : 'outline'}
                      disabled={isCurrentPlan || isUpdating === plan.id}
                      onClick={() => handleUpgrade(plan.id, plan.name)}
                    >
                      {isUpdating === plan.id ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Updating...
                        </>
                      ) : isCurrentPlan ? (
                        'Current Plan'
                      ) : (
                        `Upgrade to ${plan.name}`
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Features Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-16"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-center">Plan Comparison</CardTitle>
              <CardDescription className="text-center">
                Compare features across all plans
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4">Feature</th>
                      {plans.map((plan) => (
                        <th key={plan.id} className="text-center p-4">
                          {plan.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="p-4 font-medium">Resumes</td>
                      {plans.map((plan) => (
                        <td key={plan.id} className="text-center p-4">
                          {plan.maxResumes}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-medium">ATS Checks</td>
                      {plans.map((plan) => (
                        <td key={plan.id} className="text-center p-4">
                          {plan.maxATSChecks}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-medium">AI Rewrite Suggestions</td>
                      {plans.map((plan) => (
                        <td key={plan.id} className="text-center p-4">
                          {plan.features.aiRewriteSuggestions ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-medium">Priority Processing</td>
                      {plans.map((plan) => (
                        <td key={plan.id} className="text-center p-4">
                          {plan.features.priorityProcessing ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-medium">Resume Versions</td>
                      {plans.map((plan) => (
                        <td key={plan.id} className="text-center p-4">
                          {plan.features.resumeVersions ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </div>
  );
};

export default Plans;

