<?php
// Aggregates independent sources; never let a successful liturgical result suppress the santoral.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=900'); date_default_timezone_set('Europe/Madrid');
$date = $_GET['date'] ?? date('Y-m-d');
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) { http_response_code(400); echo json_encode(['error'=>'Fecha inválida']); exit; }
$dt = DateTime::createFromFormat('!Y-m-d', $date);
if (!$dt || $dt->format('Y-m-d') !== $date) { http_response_code(400); echo json_encode(['error'=>'Fecha inválida']); exit; }
function getUrl($url) {
  if (function_exists('curl_init')) {
    $c=curl_init($url); curl_setopt_array($c,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_FOLLOWLOCATION=>true,CURLOPT_TIMEOUT=>12,CURLOPT_USERAGENT=>'CapturataSantoral/2.0']); $body=curl_exec($c); $code=curl_getinfo($c,CURLINFO_HTTP_CODE); curl_close($c); return ($code>=200&&$code<300)?$body:false;
  }
  $ctx=stream_context_create(['http'=>['timeout'=>12,'header'=>"User-Agent: CapturataSantoral/2.0\r\n"],'https'=>['timeout'=>12,'header'=>"User-Agent: CapturataSantoral/2.0\r\n"]]);
  return @file_get_contents($url,false,$ctx);
}
$out=['date'=>$date,'liturgy'=>null,'saints'=>[],'sources'=>[],'errors'=>[]];
// Date-specific LiturCal: its API fields are known and include remembered/optional.
$lit=getUrl('https://liturcal.org/api/v1/es/days/'.$date.'.json');
if($lit){$j=json_decode($lit,true); if(is_array($j)&&!empty($j['name'])) {
  $out['liturgy']=['name'=>$j['name'],'rankLabel'=>$j['rankLabel']??($j['rank']??''),'seasonLabel'=>$j['seasonLabel']??'','summary'=>$j['summary']??'','remembered'=>$j['remembered']??[],'optional'=>$j['optional']??[]];
  $out['sources'][]='LiturCal';
} else $out['errors'][]='LiturCal: respuesta no reconocida';} else $out['errors'][]='LiturCal no disponible';
// Santopedia RSS is fetched every time, regardless of LiturCal's result.
$rss=getUrl('https://www.santopedia.com/widget.rss');
if($rss){
 libxml_use_internal_errors(true);$feed=simplexml_load_string($rss);
 if($feed){$items=[];foreach($feed->channel->item as $item){
   $title=trim((string)$item->title);$desc=trim((string)$item->description);$pub=trim((string)$item->pubDate);$stamp=$pub?strtotime($pub):false;
   $itemDate=$stamp?date('Y-m-d',$stamp):null;
   $items[]=['title'=>$title,'desc'=>$desc,'date'=>$itemDate,'stamp'=>$stamp];
 }
 // Exact date first; RSS is normally a current-day feed, so accept its latest entry only for today.
 $chosen=null;foreach($items as $it){if($it['date']===$date){$chosen=$it;break;}}
 if(!$chosen && $date===date('Y-m-d') && count($items)) {usort($items,function($a,$b){return ($b['stamp']??0)<=>($a['stamp']??0);});$chosen=$items[0];}
 if($chosen){
   $title=html_entity_decode(strip_tags($chosen['title']),ENT_QUOTES|ENT_HTML5,'UTF-8');
   $desc=html_entity_decode(strip_tags($chosen['desc']),ENT_QUOTES|ENT_HTML5,'UTF-8');
   $text=trim($title.' '.$desc);
   // Remove common editorial prefixes; keep the RSS's actual saint-name content.
   $text=preg_replace('/Santoral (?:del día|de hoy|de la fecha)?[:\-]*/iu','',$text);
   $text=preg_replace('/\s+/u',' ',$text);
   $parts=preg_split('/[,;•|]+/u',$text);
   $names=[];foreach($parts as $p){$p=trim($p);$p=preg_replace('/^(?:hoy celebramos|santos? del día|santoral)[:\-]*/iu','',$p);if(strlen($p)>1 && strlen($p)<300 && !preg_match('/https?:|leer más|santopedia|noviembre|diciembre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre/i',$p))$names[]=$p;}
   $names=array_values(array_unique($names));
   if($names){$out['saints']=$names;$out['sources'][]='Santopedia RSS';}else $out['errors'][]='Santopedia: no se pudieron extraer nombres del artículo';
 }else $out['errors'][]='Santopedia RSS no contiene una entrada para esta fecha';
 }else $out['errors'][]='Santopedia RSS: XML no válido';
}else $out['errors'][]='Santopedia RSS no disponible';
// Add remembered/optional saints from LiturCal into the merged list without replacing RSS.
foreach(['remembered','optional'] as $k){foreach(($out['liturgy'][$k]??[]) as $v){$n=is_string($v)?$v:(($v['name']??$v['title']??''));if($n)$out['saints'][]=strip_tags($n);}}
$out['saints']=array_values(array_unique(array_filter(array_map('trim',$out['saints']))));
echo json_encode($out,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
