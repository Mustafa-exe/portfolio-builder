# Vercel Deployment Guide

This guide explains how to deploy the application to Vercel with proper Firebase configuration.

## Prerequisites

- A Vercel account (sign up at [vercel.com](https://vercel.com))
- Firebase project credentials (from Firebase Console)
- Git repository connected to Vercel

## Firebase Configuration on Vercel

The application requires Firebase environment variables to be configured in Vercel. These variables are injected at build time and runtime to ensure Firebase initializes correctly.

### Required Environment Variables

Set the following environment variables in your Vercel project settings:

1. **NEXT_PUBLIC_FIREBASE_API_KEY**
   - Your Firebase API key
   - Example: `AIzaSyAIkvHT8XP6ITMSsMjiixpB0v6gUYqWn7E`

2. **NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN**
   - Your Firebase authentication domain
   - Example: `portfolio-11991.firebaseapp.com`

3. **NEXT_PUBLIC_FIREBASE_PROJECT_ID**
   - Your Firebase project ID
   - Example: `portfolio-11991`

4. **NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET**
   - Your Firebase storage bucket
   - Example: `portfolio-11991.firebasestorage.app`

5. **NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID**
   - Your Firebase messaging sender ID
   - Example: `467119106768`

6. **NEXT_PUBLIC_FIREBASE_APP_ID**
   - Your Firebase app ID
   - Example: `1:467119106768:web:27aa51d1aaef0cab36ccd5`

7. **NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID** (Optional)
   - Your Firebase analytics measurement ID
   - Example: `G-H0T6XEPH1V`

### How to Set Environment Variables in Vercel

1. Go to your Vercel project dashboard
2. Navigate to **Settings** → **Environment Variables**
3. Add each variable with its corresponding value
4. Select the environments where the variable should be available:
   - ✅ Production
   - ✅ Preview
   - ✅ Development
5. Click **Save**

### Deployment Steps

1. **Connect Repository**
   ```bash
   # Push your code to GitHub/GitLab/Bitbucket
   git add .
   git commit -m "Ready for Vercel deployment"
   git push origin main
   ```

2. **Import Project to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your Git repository
   - Vercel will auto-detect Next.js configuration

3. **Configure Environment Variables**
   - Before deploying, add all Firebase environment variables (see above)
   - Ensure all variables are set for Production, Preview, and Development

4. **Deploy**
   - Click **Deploy**
   - Vercel will build and deploy your application
   - Wait for deployment to complete

5. **Verify Deployment**
   - Visit your deployment URL
   - Navigate to the login page
   - Verify that Firebase is configured correctly (no configuration error should appear)
   - Test authentication functionality

## How the Fix Works

The application uses a dual-approach to load Firebase configuration:

### 1. Build-Time Injection (Primary)
Next.js replaces `process.env.NEXT_PUBLIC_*` variables at build time with their actual values. This is the preferred method for performance.

### 2. Runtime Injection (Fallback)
If build-time replacement fails, the root layout (`src/app/layout.tsx`) injects Firebase configuration into `window.__FIREBASE_ENV__` via an inline script. This ensures Firebase initializes correctly even if build-time replacement doesn't work in all contexts.

### Configuration Loading Priority
1. **Build-time replaced `process.env` values** (preferred)
2. **Runtime `window.__FIREBASE_ENV__` values** (fallback)

This dual approach ensures Firebase configuration works reliably in both development and production environments.

## Troubleshooting

### Firebase Configuration Error on Vercel

If you see "Firebase is not configured" error after deployment:

1. **Verify Environment Variables**
   - Go to Vercel project settings → Environment Variables
   - Ensure all required Firebase variables are set
   - Check for typos in variable names (must match exactly)

2. **Redeploy**
   - After adding/updating environment variables, trigger a new deployment
   - Go to Deployments → Click "..." → Redeploy

3. **Check Build Logs**
   - Review build logs for any errors related to environment variables
   - Look for Firebase configuration debug messages

4. **Verify Firebase Credentials**
   - Ensure Firebase credentials are valid and from the correct project
   - Check Firebase Console for correct values

### Authentication Not Working

If authentication fails after deployment:

1. **Update Firebase Authorized Domains**
   - Go to Firebase Console → Authentication → Settings → Authorized domains
   - Add your Vercel deployment domain (e.g., `your-app.vercel.app`)
   - Add any custom domains you're using

2. **Check Firebase Rules**
   - Verify Firestore security rules allow authenticated access
   - Verify Storage security rules allow authenticated access

3. **Test in Development**
   - Run `npm run dev` locally to verify authentication works
   - If it works locally but not on Vercel, the issue is likely with authorized domains

## Local Development

For local development, create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-storage-bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your-measurement-id
```

**Important:** Never commit `.env.local` to version control. It's already in `.gitignore`.

## Additional Resources

- [Vercel Environment Variables Documentation](https://vercel.com/docs/projects/environment-variables)
- [Next.js Environment Variables](https://nextjs.org/docs/app/building-your-application/configuring/environment-variables)
- [Firebase Console](https://console.firebase.google.com/)
- [Vercel Deployment Documentation](https://vercel.com/docs/deployments/overview)

## Support

If you encounter issues not covered in this guide:

1. Check the [Vercel Community](https://github.com/vercel/vercel/discussions)
2. Review [Firebase Documentation](https://firebase.google.com/docs)
3. Check application logs in Vercel dashboard
