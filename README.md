# Formora

Platforma do tworzenia **planów treningowych, dietetycznych i suplementacyjnych** dla klientów.

- 🏋️ **Panel trenera (admin)** – tworzenie i przypisywanie planów klientom
- 📊 **Dashboard klienta** – wszystkie dane, informacje i plany w jednym miejscu
- 💬 **Czat** – komunikacja trenera z klientem

> ⚠️ **Zastrzeżenie:** projekt nie jest rozwijany od 2025 roku i zawiera znane błędy (m.in. przy dodawaniu filmów).

---

## Wymagania

- [Git](https://git-scm.com/)
- [PHP](https://www.php.net/) i [Composer](https://getcomposer.org/)
- [Node.js](https://nodejs.org/) z npm
- Baza danych skonfigurowana w pliku `.env`

## Instalacja

1. Sklonuj repozytorium do wybranego folderu:

   ```bash
   git clone https://github.com/Matyniu430/formora-app.git
   cd formora-app
   ```

2. Zainstaluj zależności:

   ```bash
   composer install
   npm install
   ```

3. Utwórz plik konfiguracyjny i wygeneruj klucz aplikacji:

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. Uzupełnij dane bazy danych w `.env`, a następnie utwórz tabele i konta testowe:

   ```bash
   php artisan migrate --seed
   ```

## Uruchomienie

Otwórz **dwa terminale** i w każdym uruchom jedno polecenie:

| Terminal 1 | Terminal 2 |
|---|---|
| `npm run dev` | `php artisan serve` |

Aplikacja będzie dostępna pod adresem [http://localhost:8000](http://localhost:8000).

## Jak testować

Do dyspozycji są dwa konta testowe:

| Rola | Adres logowania | E-mail | Hasło |
|---|---|---|---|
| Trener (admin) | `/admin/login` | `mateusz@example.com` | `password123` |
| Klient | `/customer/login` | `john@example.com` | `password123` |

1. Zaloguj się jako **admin** i utwórz plany: treningowy, dietetyczny i suplementacyjny.
2. Zaloguj się jako **klient** i sprawdź, jak plany wyglądają w widoku klienta.
