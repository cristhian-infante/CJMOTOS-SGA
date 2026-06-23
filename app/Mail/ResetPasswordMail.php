<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Mail\Mailables\Address;

class ResetPasswordMail extends Mailable
{
    use Queueable, SerializesModels;

    public $user;
    public $token;

    public function __construct($user, $token)
    {
        $this->user = $user;
        $this->token = $token;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Restablece tu contraseña - CJ MOTOS',
            from: new Address('no-reply@cjmotos.com', 'CJ MOTOS'),
            replyTo: [
                new Address('no-reply@cjmotos.com', 'No responder'),
            ],
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.reset-password',
            with: [
                'url' => route('password.reset', [
                    'token' => $this->token,
                    'email' => $this->user->email,
                ]),
                'user' => $this->user,
            ],
        );
    }
}