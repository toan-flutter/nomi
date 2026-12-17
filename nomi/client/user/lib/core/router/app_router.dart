import 'package:go_router/go_router.dart';
import 'package:user/core/router/app_routes.dart';
import 'package:user/features/authentication/presentation/pages/register_page.dart';

// Configures application navigation.
class AppRouter {
  AppRouter._();

  // Creates the router and sets the initial screen.
  static final GoRouter router = GoRouter(
    initialLocation: AppRoutes.register,

    routes: [
      // Register screen.
      GoRoute(
        path: AppRoutes.register,
        builder: (context, state) => const RegisterPage(),
      ),
    ],
  );
}
