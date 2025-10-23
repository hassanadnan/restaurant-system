"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { useLanguage } from "@/contexts/language-context"

export default function AdminOTP() {
  const { verifyOTP, signInWithOTP, canResendOTP, getRemainingOTPAttempts, user, isAuthenticated } = useAuth()
  const { language } = useLanguage()
  const [otp, setOtp] = useState("")
  const [phone, setPhone] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes
  const [otpSent, setOtpSent] = useState(false)
  const [canResend, setCanResend] = useState(true)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [remainingAttempts, setRemainingAttempts] = useState(5)
  const router = useRouter()

  useEffect(() => {
    // Check if user is already authenticated
    if (isAuthenticated && user) {
      router.push("/admin/dashboard")
      return
    }

    // Countdown timer for OTP expiry
    let otpTimer: NodeJS.Timeout
    if (otpSent && timeLeft > 0) {
      otpTimer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setOtpSent(false)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    // Countdown timer for resend cooldown
    let resendTimer: NodeJS.Timeout
    if (resendCooldown > 0) {
      resendTimer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            setCanResend(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (otpTimer) clearInterval(otpTimer)
      if (resendTimer) clearInterval(resendTimer)
    }
  }, [router, isAuthenticated, user, otpSent, timeLeft, resendCooldown])

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      // Get remaining attempts before sending
      const attempts = await getRemainingOTPAttempts(phone)
      setRemainingAttempts(attempts)

      if (attempts <= 0) {
        setError(language === "sv" ? "För många försök. Försök igen senare." : "Too many attempts. Try again later.")
        setIsLoading(false)
        return
      }

      const result = await signInWithOTP(phone)
      
      if (result.error) {
        setError(result.error)
        if (result.canResendAt) {
          const cooldownSeconds = Math.ceil((result.canResendAt - Date.now()) / 1000)
          setResendCooldown(cooldownSeconds)
          setCanResend(false)
        }
      } else {
        setOtpSent(true)
        setTimeLeft(300) // Reset timer
        setSuccess(language === "sv" 
          ? `Verifieringskod skickad till ${phone}` 
          : `Verification code sent to ${phone}`)
        
        // Set initial resend cooldown
        setResendCooldown(60)
        setCanResend(false)
      }
    } catch (error) {
      setError(language === "sv" ? "Ett fel uppstod vid sändning av OTP" : "An error occurred sending OTP")
    }

    setIsLoading(false)
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const result = await verifyOTP(phone, otp)
      
      if (result.error) {
        setError(result.error)
      } else {
        // Redirect will happen automatically via auth state change
        router.push("/admin/dashboard")
      }
    } catch (error) {
      setError(language === "sv" ? "Ett fel uppstod vid verifiering av OTP" : "An error occurred verifying OTP")
    }

    setIsLoading(false)
  }

  const handleResendOTP = async () => {
    setIsResending(true)
    setError("")
    setSuccess("")

    try {
      // Check if resend is allowed
      const resendStatus = await canResendOTP(phone)
      
      if (!resendStatus.canResend && resendStatus.waitTime) {
        setError(language === "sv" 
          ? `Vänta ${resendStatus.waitTime} sekunder innan du begär en ny kod` 
          : `Wait ${resendStatus.waitTime} seconds before requesting a new code`)
        setResendCooldown(resendStatus.waitTime)
        setCanResend(false)
        setIsResending(false)
        return
      }

      const result = await signInWithOTP(phone)
      
      if (result.error) {
        setError(result.error)
        if (result.canResendAt) {
          const cooldownSeconds = Math.ceil((result.canResendAt - Date.now()) / 1000)
          setResendCooldown(cooldownSeconds)
          setCanResend(false)
        }
      } else {
        setTimeLeft(300) // Reset timer
        setSuccess(language === "sv" 
          ? "Ny verifieringskod skickad" 
          : "New verification code sent")
        
        // Set resend cooldown
        setResendCooldown(60)
        setCanResend(false)
      }
    } catch (error) {
      setError(language === "sv" ? "Ett fel uppstod vid omsändning av OTP" : "An error occurred resending OTP")
    }

    setIsResending(false)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (!otpSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              {language === "sv" ? "SMS-verifiering" : "SMS Verification"}
            </CardTitle>
            <CardDescription>
              {language === "sv" 
                ? "Ange ditt telefonnummer för att få en verifieringskod" 
                : "Enter your phone number to receive a verification code"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSendOTP} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert>
                  <AlertDescription className="text-green-600">{success}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="phone">
                  {language === "sv" ? "Telefonnummer" : "Phone Number"}
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+46701234567"
                  required
                />
                <div className="text-xs text-muted-foreground">
                  {language === "sv" 
                    ? "Använd svenskt format: +46701234567" 
                    : "Use Swedish format: +46701234567"}
                </div>
              </div>

              {remainingAttempts < 5 && (
                <div className="text-sm text-amber-600">
                  {language === "sv" 
                    ? `${remainingAttempts} försök kvar denna timme` 
                    : `${remainingAttempts} attempts remaining this hour`}
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading || remainingAttempts <= 0}
              >
                {isLoading 
                  ? (language === "sv" ? "Skickar..." : "Sending...") 
                  : (language === "sv" ? "Skicka OTP" : "Send OTP")}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => router.push("/admin/login")}
              >
                {language === "sv" ? "Tillbaka till inloggning" : "Back to Login"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            {language === "sv" ? "SMS-verifiering" : "SMS Verification"}
          </CardTitle>
          <CardDescription>
            {language === "sv" 
              ? `Vi har skickat en 6-siffrig kod till ${phone}` 
              : `We sent a 6-digit code to ${phone}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert>
                <AlertDescription className="text-green-600">{success}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="otp">
                {language === "sv" ? "Verifieringskod" : "Verification Code"}
              </Label>
              <Input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="text-center text-2xl tracking-widest"
                maxLength={6}
                required
                autoComplete="one-time-code"
              />
              <div className="text-xs text-muted-foreground text-center">
                {language === "sv" 
                  ? "Ange den 6-siffriga koden från SMS" 
                  : "Enter the 6-digit code from SMS"}
              </div>
            </div>

            {timeLeft > 0 && (
              <div className="text-center text-sm text-muted-foreground">
                {language === "sv" 
                  ? `Koden går ut om ${formatTime(timeLeft)}` 
                  : `Code expires in ${formatTime(timeLeft)}`}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading || otp.length !== 6}>
              {isLoading 
                ? (language === "sv" ? "Verifierar..." : "Verifying...") 
                : (language === "sv" ? "Verifiera" : "Verify")}
            </Button>

            {timeLeft > 0 ? (
              <Button
                type="button"
                variant="outline"
                className="w-full bg-transparent"
                onClick={handleResendOTP}
                disabled={isResending || !canResend || resendCooldown > 0}
              >
                {isResending 
                  ? (language === "sv" ? "Skickar om..." : "Resending...") 
                  : resendCooldown > 0
                  ? (language === "sv" 
                      ? `Skicka om (${resendCooldown}s)` 
                      : `Resend (${resendCooldown}s)`)
                  : (language === "sv" ? "Skicka om kod" : "Resend Code")}
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => {
                  setOtpSent(false)
                  setOtp("")
                  setError("")
                  setSuccess("")
                }}
              >
                {language === "sv" ? "Försök igen" : "Try Again"}
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              className="w-full bg-transparent"
              onClick={() => router.push("/admin/login")}
            >
              {language === "sv" ? "Tillbaka till inloggning" : "Back to Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
