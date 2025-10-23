# SMS Provider Setup for OTP Authentication

This document explains how to configure SMS providers for OTP (One-Time Password) authentication in the restaurant management system.

## Overview

The system supports multiple SMS providers for sending OTP codes:
- **Twilio** (Recommended for Swedish market)
- **MessageBird** (Alternative option)
- **Vonage** (Alternative option)

## Supabase Configuration

### Step 1: Enable Phone Authentication

1. Go to your Supabase Dashboard
2. Navigate to **Authentication > Providers**
3. Enable **Phone** authentication
4. Configure your SMS provider settings

### Step 2: Configure SMS Provider in Supabase

#### Option A: Twilio (Recommended)

Twilio provides excellent coverage for Sweden and reliable SMS delivery.

**Supabase Dashboard Configuration:**
1. In Authentication > Providers > Phone
2. Select **Twilio** as SMS Provider
3. Enter your Twilio credentials:
   - **Account SID**: Your Twilio Account SID
   - **Auth Token**: Your Twilio Auth Token
   - **From Number**: Your Twilio phone number (must be verified)

**Environment Variables:**
```bash
# Add to your .env.local file
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

#### Option B: MessageBird

Good alternative for European markets.

**Supabase Dashboard Configuration:**
1. In Authentication > Providers > Phone
2. Select **MessageBird** as SMS Provider
3. Enter your MessageBird API key

**Environment Variables:**
```bash
# Add to your .env.local file
MESSAGEBIRD_API_KEY=your_messagebird_api_key
```

#### Option C: Vonage (formerly Nexmo)

Another reliable option for international SMS.

**Supabase Dashboard Configuration:**
1. In Authentication > Providers > Phone
2. Select **Vonage** as SMS Provider
3. Enter your Vonage credentials:
   - **API Key**: Your Vonage API Key
   - **API Secret**: Your Vonage API Secret

**Environment Variables:**
```bash
# Add to your .env.local file
VONAGE_API_KEY=your_vonage_api_key
VONAGE_API_SECRET=your_vonage_api_secret
```

## Provider Setup Instructions

### Twilio Setup (Recommended)

1. **Create Twilio Account**
   - Go to [twilio.com](https://www.twilio.com)
   - Sign up for an account
   - Verify your identity (required for SMS services)

2. **Get Phone Number**
   - In Twilio Console, go to Phone Numbers > Manage > Buy a number
   - Choose a Swedish number (+46) for better delivery rates
   - Purchase the number

3. **Get Credentials**
   - Account SID: Found on your Twilio Console Dashboard
   - Auth Token: Found on your Twilio Console Dashboard (click to reveal)
   - Phone Number: The number you purchased (format: +46xxxxxxxxx)

4. **Configure Messaging**
   - Ensure your account is verified for production use
   - Set up any required compliance features for Swedish regulations

### MessageBird Setup

1. **Create MessageBird Account**
   - Go to [messagebird.com](https://www.messagebird.com)
   - Sign up and verify your account

2. **Get API Key**
   - In MessageBird Dashboard, go to Developers > API access
   - Create a new API key or use the existing one

3. **Configure SMS**
   - Verify your sender ID for Sweden
   - Ensure compliance with Swedish SMS regulations

### Vonage Setup

1. **Create Vonage Account**
   - Go to [vonage.com](https://www.vonage.com)
   - Sign up for API account

2. **Get Credentials**
   - API Key: Found in your Vonage Dashboard
   - API Secret: Found in your Vonage Dashboard

## Testing Configuration

### Local Testing

For local development, you can test SMS functionality:

1. **Twilio Test Credentials**
   ```bash
   # Use Twilio test credentials for development
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_test_auth_token
   TWILIO_PHONE_NUMBER=+15005550006  # Twilio test number
   ```

2. **Test Phone Numbers**
   - Use your own verified phone number for testing
   - Twilio provides test numbers that don't send actual SMS

### Production Deployment

1. **Verify Provider Account**
   - Ensure your SMS provider account is fully verified
   - Complete any required business verification

2. **Set Production Environment Variables**
   ```bash
   # Production environment variables
   TWILIO_ACCOUNT_SID=your_production_account_sid
   TWILIO_AUTH_TOKEN=your_production_auth_token
   TWILIO_PHONE_NUMBER=your_production_phone_number
   ```

3. **Configure Rate Limits**
   - Set appropriate rate limits in Supabase Dashboard
   - Configure OTP expiry time (default: 5 minutes)

## Swedish Compliance

### Regulations
- Ensure compliance with Swedish telecommunications regulations
- Follow GDPR requirements for phone number handling
- Implement proper consent mechanisms

### Best Practices
- Use Swedish phone numbers (+46) for better delivery rates
- Include opt-out instructions in SMS messages
- Respect user preferences for SMS communication

## Troubleshooting

### Common Issues

1. **SMS Not Delivered**
   - Check phone number format (+46xxxxxxxxx)
   - Verify SMS provider account status
   - Check rate limits and quotas

2. **Invalid Credentials Error**
   - Verify environment variables are set correctly
   - Check Supabase provider configuration
   - Ensure credentials are for the correct environment

3. **Rate Limiting Issues**
   - Check Supabase rate limit settings
   - Verify SMS provider rate limits
   - Implement proper error handling

### Debug Steps

1. **Check Supabase Logs**
   - Go to Supabase Dashboard > Logs
   - Look for authentication-related errors

2. **Verify Environment Variables**
   ```bash
   # Check if variables are loaded
   console.log(process.env.TWILIO_ACCOUNT_SID)
   ```

3. **Test SMS Provider Directly**
   - Use provider's test API to verify credentials
   - Send test SMS outside of Supabase

## Security Considerations

### Environment Variables
- Never commit SMS provider credentials to version control
- Use different credentials for development and production
- Rotate credentials regularly

### Rate Limiting
- Implement application-level rate limiting
- Monitor for abuse patterns
- Set up alerts for unusual SMS volume

### Phone Number Validation
- Validate phone number format before sending
- Implement country-specific validation
- Consider phone number verification services

## Cost Optimization

### SMS Costs
- Monitor SMS usage and costs
- Implement efficient retry logic
- Use appropriate message length to avoid multi-part SMS

### Provider Comparison
- Compare costs between providers for Swedish market
- Consider volume discounts
- Monitor delivery rates and adjust accordingly

## Support

For issues with SMS provider setup:
1. Check provider documentation
2. Contact SMS provider support
3. Review Supabase authentication logs
4. Check application error logs

## References

- [Supabase Phone Auth Documentation](https://supabase.com/docs/guides/auth/phone-login)
- [Twilio SMS Documentation](https://www.twilio.com/docs/sms)
- [MessageBird SMS API](https://developers.messagebird.com/api/sms-messaging/)
- [Vonage SMS API](https://developer.vonage.com/messaging/sms/overview)