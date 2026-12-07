import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Info, Loader2, ShieldCheck } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLogin } from '@/lib/api/hooks/useAuth'
import { loginSchema, type LoginFormData } from '@/lib/schemas'
import { useUserStore } from '@/store/user.store'

export function LoginForm() {
  const { login, isPending } = useLogin()
  const { error } = useUserStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = (data: LoginFormData) => {
    login(data)
  }

  return (
    <section className="login-panel" aria-labelledby="login-title">
      <div className="login-panel__content">
        <div className="login-eyebrow">
          <span className="status-dot" />
          WORKSPACE ACCESS
        </div>

        <h1 id="login-title">Welcome back<span>.</span></h1>
        <p className="login-intro">
          Sign in to access your workspace.
        </p>

        <form className="manual-login" onSubmit={handleSubmit(onSubmit)} noValidate>
          <label htmlFor="email">Email address</label>
          <Input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="you@company.com"
            className="manual-login__input"
            aria-invalid={errors.email ? true : undefined}
            disabled={isPending}
            {...register('email')}
          />
          {errors.email && (
            <p className="field-error" role="alert">{errors.email.message}</p>
          )}

          <label htmlFor="password">Password</label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            className="manual-login__input"
            aria-invalid={errors.password ? true : undefined}
            disabled={isPending}
            {...register('password')}
          />
          {errors.password && (
            <p className="field-error" role="alert">{errors.password.message}</p>
          )}

          {error && (
            <div className="form-error" role="alert">
              <Info size={16} aria-hidden="true" />
              <p>{error}</p>
            </div>
          )}

          <Button
            type="submit"
            className="manual-login__button"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                Signing in…
              </>
            ) : (
              <>
                Sign in
                <ArrowRight size={17} aria-hidden="true" />
              </>
            )}
          </Button>
        </form>

        <div className="provider-section">
          <div className="provider-label">
            <span>OR CONTINUE WITH</span>
            <span className="provider-line" />
          </div>

          <Button
            type="button"
            className="provider-button"
            disabled
            aria-describedby="provider-status"
          >
            <span className="microsoft-mark" aria-hidden="true">
              <span /><span /><span /><span />
            </span>
            <span>Microsoft</span>
            <ArrowRight className="provider-arrow" aria-hidden="true" />
          </Button>

          <div className="provider-status" id="provider-status">
            <Info size={16} aria-hidden="true" />
            <p>
              <strong>Sign-in is not connected yet.</strong>
              <span> Microsoft Entra ID integration is coming soon.</span>
            </p>
          </div>
        </div>

        <div className="login-note">
          <ShieldCheck size={19} aria-hidden="true" />
          <p>
            Email sign-in calls the API configured via <code>VITE_API_BASE_URL</code>.
            Microsoft sign-in will be enabled once Entra ID is connected.
          </p>
        </div>
      </div>

      <footer className="login-footer">
        <span>WORKSPACE ID</span>
        <span>One account. Your workspace.</span>
      </footer>
    </section>
  )
}
