// Defines the authentication operations required by the Domain layer.
abstract class AuthRepository {
  Future<void> registerWithEmail({
    required String username,
    required String email,
    required String password,
  });
}
