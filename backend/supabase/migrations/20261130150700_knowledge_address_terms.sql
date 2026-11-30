-- El documento verificado nombra la dirección y la tienda para que la búsqueda textual las encuentre.

update public.knowledge_documents
set body = body || ' La dirección de la tienda es Jr. Ayacucho 322, Huancayo.'
where title = 'Datos institucionales verificados'
  and publication_status = 'published'
  and body not like '%La dirección de la tienda es Jr. Ayacucho 322, Huancayo.%';

update public.knowledge_chunks as chunk
set content = document.body
from public.knowledge_documents as document
where chunk.document_id = document.id
  and document.title = 'Datos institucionales verificados';
