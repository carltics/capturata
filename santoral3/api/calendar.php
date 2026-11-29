<?php
// Fetches Santopedia's public ICS feed. No credentials or database needed.
header('Content-Type: text/calendar; charset=utf-8');
header('Cache-Control: public, max-age=3600');
$url='https://www.santopedia.com/widget.ics';
$body=false;
if(function_exists('curl_init')){
 $ch=curl_init($url);curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_FOLLOWLOCATION=>true,CURLOPT_TIMEOUT=>15,CURLOPT_USERAGENT=>'SantoralDiarioPWA/1.0']);$body=curl_exec($ch);$code=curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);if($code<200||$code>=300)$body=false;
}else{
 $ctx=stream_context_create(['http'=>['timeout'=>15,'header'=>"User-Agent: SantoralDiarioPWA/1.0\r\n"],'https'=>['timeout'=>15,'header'=>"User-Agent: SantoralDiarioPWA/1.0\r\n"]]);$body=@file_get_contents($url,false,$ctx);
}
if($body===false){http_response_code(502);header('Content-Type: application/json; charset=utf-8');echo json_encode(['error'=>'Santopedia no disponible']);exit;}
echo $body;
