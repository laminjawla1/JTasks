"use client"

import { CircleAlert, Loader2, Mail, RefreshCwIcon } from "lucide-react"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { useEffect, useState } from "react"
import { FormErrors } from "@/definitions"
import { userAuthStore } from "@/store/store"
import { toast } from "@/components/ui/toast"
import { useRouter } from "next/navigation"
import { userService } from "@/services/users"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const OTP_COOL_DOWN = 60

const VerifyEmail = () => {
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const { user, updateUser } = userAuthStore()
  const [code, setCode] = useState("")
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const [nextOTPIn, setNextOTPIn] = useState(0)
  const [errors, setErrors] = useState<FormErrors>({})

  const verifyEmail = async () => {
    if (!user) return
    try {
      setVerifying(true)
      const response = await userService.verifyEmail({ code })
      if (response.ok) {
        const data = await response.json()
        toast.add({
          type: "success",
          description: data.message,
        })
        user.emailVerified = true
        updateUser(user)
        router.push("/dashboard")
      } else {
        const data = await response.json()
        setErrors(data.errors)
        toast.add({
          type: "error",
          description: data.errors.message,
        })
      }
    } catch (error) {
      console.error("Unable to verify your email: ", error)
    } finally {
      setVerifying(false)
    }
  }

  const resendVerification = async () => {
    try {
      setResending(true)
      setErrors({})
      const response = await userService.resendVerification()
      if (response.ok) {
        const data = await response.json()
        toast.add({
          type: "success",
          description: data.message,
        })
        setCode("")
        // The countdown itself is driven by the effect below
        setNextOTPIn(OTP_COOL_DOWN)
      } else {
        const data = await response.json()
        setErrors(data.errors)
      }
    } catch (error) {
      console.error("Unable to resend verification: ", error)
    } finally {
      setResending(false)
    }
  }

  // Count down one second at a time. Re-runs after each tick and cleans up
  // its timer, so there is only ever one timer and it stops at 0.
  useEffect(() => {
    if (nextOTPIn <= 0) return
    const timer = setTimeout(() => setNextOTPIn((prev) => prev - 1), 1000)
    return () => clearTimeout(timer)
  }, [nextOTPIn])

  useEffect(() => {
    if (user?.emailVerified) {
      toast.add({
        type: "warning",
        description: "Your email is already verified",
      })
      router.push("/dashboard")
    } else {
      setMounted(true)
    }
  }, [])

  if (!mounted) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <Loader2
          className="size-8 animate-spin text-primary"
          aria-label="Loading"
        />
      </div>
    )
  }

  const busy = verifying || resending

  return (
    <Card className="mx-auto w-full max-w-md">
      <form
        className="contents"
        onSubmit={(e) => {
          e.preventDefault()
          if (code.length === 6 && !busy) verifyEmail()
        }}
      >
        <CardHeader className="items-center text-center">
          <span className="mx-auto mb-2 grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
            <Mail className="size-6" />
          </span>
          <CardTitle className="text-xl">Verify your email</CardTitle>
          <CardDescription>
            Enter the 6-digit code we sent to{" "}
            <span className="font-medium text-foreground">{user?.email}</span>.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {errors?.message && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Something went wrong</AlertTitle>
              <AlertDescription>{errors.message}</AlertDescription>
            </Alert>
          )}

          <Field>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="otp-verification">
                Verification code
              </FieldLabel>

              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={resendVerification}
                disabled={nextOTPIn > 0 || busy}
              >
                <RefreshCwIcon className={resending ? "animate-spin" : ""} />
                {nextOTPIn > 0 ? `Resend in ${nextOTPIn}s` : "Resend code"}
              </Button>
            </div>

            <div className="flex justify-center py-1">
              <InputOTP
                maxLength={6}
                id="otp-verification"
                autoFocus
                required
                pattern={REGEXP_ONLY_DIGITS}
                inputMode="numeric"
                value={code}
                onChange={(value) => {
                  setCode(value)
                  if (errors?.message) setErrors({})
                }}
                disabled={busy}
              >
                <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator className="mx-2" />
                <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>

            <FieldDescription className="text-center">
              <a href="#" className="underline underline-offset-4">
                I no longer have access to this email address.
              </a>
            </FieldDescription>
          </Field>
        </CardContent>

        <CardFooter className="flex-col gap-4">
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={busy || code.length !== 6}
          >
            {verifying && <Loader2 className="animate-spin" />}
            Verify
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Having trouble signing in?{" "}
            <a
              href="#"
              className="underline underline-offset-4 transition-colors hover:text-primary"
            >
              Contact support
            </a>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}

export default VerifyEmail
