import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import LinkedInProvider from 'next-auth/providers/linkedin';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

// Only register providers that have valid credentials configured
const providers = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  providers.push(
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    })
  );
}

if (process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET) {
  providers.push(
    LinkedInProvider({
      clientId: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
      authorization: {
        params: { scope: 'openid profile email' },
      },
    })
  );
}

// Export which providers are available (for the UI to check)
export const availableProviders = {
  google: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  github: !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
  linkedin: !!(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET),
};

export const authOptions = {
  providers,
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user, account, profile }) {
      try {
        await dbConnect();

        const provider = account.provider; // 'google', 'github', 'linkedin'
        const email = user.email?.toLowerCase();

        if (!email) return false;

        // Check if user exists by email
        let dbUser = await User.findOne({ email });

        if (dbUser) {
          // User exists — update provider info if they don't have one yet
          if (!dbUser.provider || dbUser.provider === 'credentials') {
            // Link social account to existing credentials account
            dbUser.provider = provider;
            dbUser.providerId = account.providerAccountId;
          }
          if (user.image && !dbUser.avatar) {
            dbUser.avatar = user.image;
          }
          dbUser.updateStreak();
          await dbUser.save();
        } else {
          // Create new user from social auth
          dbUser = await User.create({
            name: user.name || profile?.name || 'User',
            email,
            provider,
            providerId: account.providerAccountId,
            avatar: user.image || null,
            targetRole: '',
            experienceLevel: 'Mid-Level',
          });
        }

        // Attach the MongoDB user ID to the user object for the jwt callback
        user.dbId = dbUser._id.toString();
        return true;
      } catch (error) {
        console.error('NextAuth signIn callback error:', error);
        return false;
      }
    },

    async jwt({ token, user }) {
      // On initial sign-in, persist the DB user ID into the JWT
      if (user?.dbId) {
        token.dbId = user.dbId;
      }
      return token;
    },

    async session({ session, token }) {
      // Make the DB user ID available in the session
      if (token?.dbId) {
        session.user.dbId = token.dbId;
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      return `${baseUrl}/auth-callback`;
    },
  },
};
