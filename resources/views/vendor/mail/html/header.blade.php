@props(['url'])
<tr>
<td class="header">
<a href="{{ $url }}" style="display: inline-block;">
@if (trim($slot) === 'Formora')
<img src="https://formora.s3.us-east-1.amazonaws.com/images/logo-red.png" class="logo" alt="formora Logo">
@else
{!! $slot !!}
@endif
</a>
</td>
</tr>
