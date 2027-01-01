import { Injectable, inject } from '@angular/core';
import { RateLimitError, ServiceUnavailableError } from '../../../core/services/frontend-gateway';
import { SUPABASE_CLIENT } from '../../../core/supabase/supabase-client';
import { ReportReason } from './report-reasons';

@Injectable({ providedIn: 'root' })
export class ReportApi {
  private readonly client = inject(SUPABASE_CLIENT);

  /** No account needed: like for a part, a guest session is opened when there is none. */
  async send(wirdId: string, reason: ReportReason, message: string): Promise<void> {
    const client = await this.client();
    const { data, error } = await client.auth.getSession();
    if (error) throw new ServiceUnavailableError();
    if (!data.session) {
      const guest = await client.auth.signInAnonymously();
      if (guest.error || !guest.data.session) throw new ServiceUnavailableError();
    }
    const result = await client.rpc('report_wird', {
      p_wird_id: wirdId,
      p_reason: reason,
      p_message: message,
    });
    if (result.error?.message === 'rate_limited') throw new RateLimitError();
    if (result.error) throw new ServiceUnavailableError();
  }
}
