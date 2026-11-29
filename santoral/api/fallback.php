<?php
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: public, max-age=3600');
$year=(int)($_GET['year']??date('Y'));$year=max(2020,min(2035,$year));$url='https://www.santopedia.com/widget.rss';
$ctx=stream_context_create(['http'=>['timeout'=>12,'header'=>"User-Agent: CapturataSantoral/1.0\r\n"],'https'=>['timeout'=>12,'header'=>"User-Agent: CapturataSantoral/1.0\r\n"]]);$xml=@file_get_contents($url,false,$ctx);
if(!$xml&&function_exists('curl_init')){$c=curl_init($url);curl_setopt_array($c,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_FOLLOWLOCATION=>true,CURLOPT_TIMEOUT=>12,CURLOPT_USERAGENT=>'CapturataSantoral/1.0']);$xml=curl_exec($c);$code=curl_getinfo($c,CURLINFO_HTTP_CODE);curl_close($c);if($code<200||$code>=300)$xml=false;}
if(!$xml){http_response_code(502);echo json_encode(['error'=>'RSS no disponible','days'=>new stdClass()]);exit;}
$days=[];libxml_use_internal_errors(true);$feed=simplexml_load_string($xml);if($feed){foreach($feed->channel->item as $item){$title=trim((string)$item->title);$desc=trim(strip_tags((string)$item->description));$date=trim((string)$item->pubDate);$stamp=$date?strtotime($date):false;if($stamp){$key=date('Y-m-d',$stamp);$names=[];if($title)$names[]=$title; // RSS item title is a useful compact fallback, description kept only when title absent.
if(!$names&&$desc)$names[]=$desc;$days[$key]=$names;}}}
// Today's RSS is only reliably populated; expose only valid dates rather than fabricate historical values.
echo json_encode(['days'=>$days,'source'=>'Santopedia RSS'],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
