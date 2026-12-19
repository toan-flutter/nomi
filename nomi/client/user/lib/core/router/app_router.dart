import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../features/authentication/presentation/bloc/auth_bloc.dart';
import '../../features/authentication/presentation/bloc/auth_state.dart';
import '../../features/authentication/presentation/pages/home_page.dart';
import '../../features/authentication/presentation/pages/login_page.dart';
import '../../features/authentication/presentation/pages/register_page.dart';
import '../../features/authentication/presentation/pages/startup_page.dart';
import '../../features/authentication/presentation/pages/verify_email_page.dart';

import 'app_routes.dart';

class AppRouter {
  AppRouter(AuthBloc authBloc) {
    _refreshNotifier = AuthRefreshNotifier(authBloc.stream);

    _router = GoRouter(
      initialLocation: AppRoutes.startup,
      refreshListenable: _refreshNotifier,
      redirect: (context, state) {
        final authState = authBloc.state;
        final location = state.matchedLocation;

        if (authState is AuthInitial ||
            authState is AuthStartupFailure) {
          return location == AppRoutes.startup
              ? null
              : AppRoutes.startup;
        }

        if (authState is AuthLoading) {
          return null;
        }

        if (authState is AuthAuthenticated) {
          return location == AppRoutes.home
              ? null
              : AppRoutes.home;
        }

        if (authState is AuthUnauthenticated ||
            authState is AuthLoggedOut) {
          const publicRoutes = {
            AppRoutes.login,
            AppRoutes.register,
            AppRoutes.verifyEmail,
          };

          return publicRoutes.contains(location)
              ? null
              : AppRoutes.login;
        }

        return null;
      },
      routes: [
        GoRoute(
          path: AppRoutes.startup,
          builder: (context, state) => const StartupPage(),
        ),
        GoRoute(
          path: AppRoutes.login,
          builder: (context, state) => const LoginPage(),
        ),
        GoRoute(
          path: AppRoutes.register,
          builder: (context, state) => const RegisterPage(),
        ),
        GoRoute(
          path: AppRoutes.verifyEmail,
          builder: (context, state) {
            return VerifyEmailPage(
              email: state.extra as String? ?? '',
            );
          },
        ),
        GoRoute(
          path: AppRoutes.home,
          builder: (context, state) => const HomePage(),
        ),
      ],
    );
  }

  late final GoRouter _router;
  late final AuthRefreshNotifier _refreshNotifier;

  GoRouter get router => _router;

  void dispose() {
    _refreshNotifier.dispose();
    _router.dispose();
  }
}

class AuthRefreshNotifier extends ChangeNotifier {
  AuthRefreshNotifier(Stream<AuthState> stream) {
    _subscription = stream.listen((_) {
      notifyListeners();
    });
  }

  late final StreamSubscription<AuthState> _subscription;

  @override
  void dispose() {
    _subscription.cancel();
    super.dispose();
  }
}